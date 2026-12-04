package com.uajms.biblioteca.service;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.exception.*;
import com.uajms.biblioteca.model.Persona;
import com.uajms.biblioteca.repository.PersonaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class PersonaService {

    private final PersonaRepository personaRepository;
    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.fotos.dir:uploads/fotos}")
    private String fotosDir;

    private record Ctx(Map<Integer, Integer> ci, Map<Integer, List<String>> tel, Map<Integer, String> login) {}

    private Ctx ctx() {
        Map<Integer, Integer> ci = new HashMap<>();
        Map<Integer, List<String>> tel = new HashMap<>();
        Map<Integer, String> login = new HashMap<>();
        jdbc.query("SELECT codper, ci FROM datos", rs -> { ci.put(rs.getInt(1), rs.getInt(2)); });
        jdbc.query("SELECT codper, numero FROM telefonos ORDER BY numero",
                rs -> { tel.computeIfAbsent(rs.getInt(1), k -> new ArrayList<>()).add(rs.getString(2)); });
        jdbc.query("SELECT codper, login FROM usuarios", rs -> { login.put(rs.getInt(1), rs.getString(2)); });
        return new Ctx(ci, tel, login);
    }

    private PersonaResponseDTO toDTO(Persona p, Ctx c) {
        return PersonaResponseDTO.builder()
                .codper(p.getCodper()).nombre(p.getNombre()).ap(p.getAp()).am(p.getAm())
                .genero(p.getGenero()).estado(p.getEstado()).tipoper(p.getTipoper()).foto(p.getFoto())
                .cedula(c.ci().get(p.getCodper()))
                .telefonos(c.tel().getOrDefault(p.getCodper(), List.of()))
                .tieneAcceso(c.login().containsKey(p.getCodper()))
                .login(c.login().get(p.getCodper()))
                .build();
    }

    private Persona buscar(Integer codper) {
        return personaRepository.findById(codper)
                .orElseThrow(() -> new RecursoNoEncontradoException("Persona no encontrada"));
    }

    private int contar(String sql, Object... args) {
        Integer n = jdbc.queryForObject(sql, Integer.class, args);
        return n == null ? 0 : n;
    }

    public List<PersonaResponseDTO> listar() {
        Ctx c = ctx();
        return personaRepository.findAll(Sort.by("ap", "am", "nombre")).stream().map(p -> toDTO(p, c)).toList();
    }

    @Transactional
    public PersonaResponseDTO crear(PersonaRequestDTO d) {
        validarCedula(d.getCedula(), -1);
        Persona p = Persona.builder().nombre(d.getNombre().trim()).ap(vacio(d.getAp())).am(vacio(d.getAm()))
                .genero(d.getGenero()).tipoper(d.getTipoper()).estado(1).build();
        p = personaRepository.save(p);
        guardarDatos(p.getCodper(), d.getCedula());
        guardarTelefonos(p.getCodper(), d.getTelefonos());
        return toDTO(p, ctx());
    }

    @Transactional
    public PersonaResponseDTO modificar(Integer codper, PersonaRequestDTO d) {
        Persona p = buscar(codper);
        validarCedula(d.getCedula(), codper);
        p.setNombre(d.getNombre().trim()); p.setAp(vacio(d.getAp())); p.setAm(vacio(d.getAm()));
        p.setGenero(d.getGenero()); p.setTipoper(d.getTipoper());
        personaRepository.save(p);
        guardarDatos(codper, d.getCedula());
        guardarTelefonos(codper, d.getTelefonos());
        return toDTO(p, ctx());
    }

    @Transactional
    public void eliminar(Integer codper) { Persona p = buscar(codper); p.setEstado(0); personaRepository.save(p); }

    @Transactional
    public void habilitar(Integer codper) { Persona p = buscar(codper); p.setEstado(1); personaRepository.save(p); }

    // ---------- B-4.5 / B-4.6 ----------
    @Transactional
    public PersonaResponseDTO asignarAcceso(Integer codper, AccesoRequestDTO d) {
        Persona p = buscar(codper);
        validarClaves(d);
        if (contar("SELECT COUNT(*) FROM usuarios WHERE codper=?", codper) > 0)
            throw new OperacionInvalidaException("La persona ya tiene datos de acceso");
        if (contar("SELECT COUNT(*) FROM usuarios WHERE login=?", d.getLogin().trim()) > 0)
            throw new OperacionInvalidaException("El nombre de usuario ya existe");
        jdbc.update("INSERT INTO usuarios (login, passwd, estado, codper) VALUES (?,?,1,?)",
                d.getLogin().trim(), passwordEncoder.encode(d.getPassword()), codper);
        return toDTO(p, ctx());
    }

    @Transactional
    public PersonaResponseDTO modificarAcceso(Integer codper, AccesoRequestDTO d) {
        Persona p = buscar(codper);
        validarClaves(d);
        List<String> logins = jdbc.queryForList("SELECT login FROM usuarios WHERE codper=?", String.class, codper);
        if (logins.isEmpty()) throw new RecursoNoEncontradoException("La persona no tiene datos de acceso");
        jdbc.update("UPDATE usuarios SET passwd=? WHERE login=?", passwordEncoder.encode(d.getPassword()), logins.get(0));
        return toDTO(p, ctx());
    }

    private void validarClaves(AccesoRequestDTO d) {
        if (d.getPassword().length() < 4) throw new OperacionInvalidaException("El password debe tener al menos 4 caracteres");
        if (!d.getPassword().equals(d.getRepetir())) throw new OperacionInvalidaException("Los passwords no coinciden");
    }

    // ---------- B-3 / B-3.2 perfil y foto ----------
    public PersonaResponseDTO perfil(String login) {
        List<Integer> l = jdbc.queryForList("SELECT codper FROM usuarios WHERE login=?", Integer.class, login);
        if (l.isEmpty()) throw new RecursoNoEncontradoException("Usuario no encontrado");
        return toDTO(buscar(l.get(0)), ctx());
    }

    public Integer codperDe(String login) {
        List<Integer> l = jdbc.queryForList("SELECT codper FROM usuarios WHERE login=?", Integer.class, login);
        if (l.isEmpty()) throw new RecursoNoEncontradoException("Usuario no encontrado");
        return l.get(0);
    }

    @Transactional
    public PersonaResponseDTO guardarFoto(Integer codper, MultipartFile archivo) {
        Persona p = buscar(codper);
        String tipo = archivo.getContentType();
        if (archivo.isEmpty() || tipo == null || !tipo.startsWith("image/"))
            throw new OperacionInvalidaException("El archivo debe ser una imagen");
        String orig = archivo.getOriginalFilename() == null ? "" : archivo.getOriginalFilename().toLowerCase();
        String ext = orig.contains(".") ? orig.substring(orig.lastIndexOf('.')) : ".jpg";
        if (!ext.matches("\\.(jpg|jpeg|png|gif|webp)"))
            throw new OperacionInvalidaException("Formato no permitido (jpg, png, gif, webp)");
        String nombre = codper + "_" + System.currentTimeMillis() + ext;
        try {
            Path dir = Paths.get(fotosDir).toAbsolutePath().normalize();
            Files.createDirectories(dir);
            Files.copy(archivo.getInputStream(), dir.resolve(nombre), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new OperacionInvalidaException("No se pudo guardar la foto");
        }
        p.setFoto(nombre);
        personaRepository.save(p);
        return toDTO(p, ctx());
    }

    public Resource cargarFoto(String nombre) {
        if (nombre.contains("..") || nombre.contains("/") || nombre.contains("\\"))
            throw new RecursoNoEncontradoException("Foto no encontrada");
        try {
            Path f = Paths.get(fotosDir).toAbsolutePath().normalize().resolve(nombre);
            if (!Files.exists(f)) throw new RecursoNoEncontradoException("Foto no encontrada");
            return new UrlResource(f.toUri());
        } catch (java.net.MalformedURLException e) {
            throw new RecursoNoEncontradoException("Foto no encontrada");
        }
    }

    // ---------- auxiliares ----------
    private void validarCedula(Integer ci, Integer codper) {
        if (ci != null && contar("SELECT COUNT(*) FROM datos WHERE ci=? AND codper<>?", ci, codper) > 0)
            throw new OperacionInvalidaException("La cédula ya está registrada");
    }

    private void guardarDatos(Integer codper, Integer ci) {
        jdbc.update("DELETE FROM datos WHERE codper=?", codper);
        if (ci != null) jdbc.update("INSERT INTO datos (ci, codper) VALUES (?,?)", ci, codper);
    }

    private void guardarTelefonos(Integer codper, List<String> numeros) {
        jdbc.update("DELETE FROM telefonos WHERE codper=?", codper);
        if (numeros == null) return;
        for (String n : new LinkedHashSet<>(numeros)) {
            if (n != null && !n.isBlank())
                jdbc.update("INSERT INTO telefonos (codper, numero) VALUES (?,?)", codper, n.trim());
        }
    }

    private String vacio(String s) { return (s == null || s.isBlank()) ? null : s.trim(); }
}