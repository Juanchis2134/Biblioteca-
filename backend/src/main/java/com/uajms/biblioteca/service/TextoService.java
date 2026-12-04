package com.uajms.biblioteca.service;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.exception.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.sql.Date;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
@RequiredArgsConstructor
public class TextoService {

    private final JdbcTemplate jdbc;

    @Value("${app.docs.dir:uploads/docs}")
    private String docsDir;

    // ---------- listar ----------
    public List<TextoDTO> listar() {
        Map<Integer, List<AutorRefDTO>> autores = new HashMap<>();
        jdbc.query("""
            SELECT es.codt, au.coda, TRIM(CONCAT(COALESCE(au.ap,''),' ',COALESCE(au.am,''),' ',au.nombre))
            FROM escriben es JOIN autores au ON au.coda = es.coda ORDER BY au.ap, au.nombre""",
            rs -> { autores.computeIfAbsent(rs.getInt(1), k -> new ArrayList<>())
                    .add(new AutorRefDTO(rs.getInt(2), rs.getString(3))); });

        return jdbc.query("""
            SELECT t.codt, t.titulo, t.resumen, t.isbn, t.edicion, t.fechapub,
                   t.coda, a.nombre, t.code, e.nombre, t.estado,
                   tp.codtipo, tp.nombre, tp.sw, tx.docum
            FROM textos t
              JOIN areas a ON a.coda = t.coda
              JOIN editoriales e ON e.code = t.code
              LEFT JOIN tipotex tx ON tx.codt = t.codt
              LEFT JOIN tipos tp ON tp.codtipo = tx.codtipo
            ORDER BY t.titulo""",
            (rs, i) -> new TextoDTO(rs.getInt(1), rs.getString(2), rs.getString(3), rs.getString(4),
                    (Integer) rs.getObject(5), rs.getDate(6) == null ? null : rs.getDate(6).toString(),
                    rs.getInt(7), rs.getString(8), rs.getInt(9), rs.getString(10),
                    (Integer) rs.getObject(12), rs.getString(13), (Integer) rs.getObject(14), rs.getString(15),
                    rs.getInt(11), autores.getOrDefault(rs.getInt(1), List.of())));
    }

    private TextoDTO buscar(Integer codt) {
        return listar().stream().filter(t -> t.codt().equals(codt)).findFirst()
                .orElseThrow(() -> new RecursoNoEncontradoException("Texto no encontrado"));
    }

    // ---------- crear / modificar ----------
    @Transactional
    public TextoDTO crear(TextoRequestDTO d, MultipartFile archivo) {
        validarReferencias(d);
        Integer codt = jdbc.queryForObject("SELECT COALESCE(MAX(codt),0)+1 FROM textos", Integer.class);
        jdbc.update("""
            INSERT INTO textos (codt, titulo, resumen, isbn, edicion, fechapub, coda, code, estado)
            VALUES (?,?,?,?,?,?,?,?,1)""", codt,
                d.getTitulo().trim(), vacio(d.getResumen()), vacio(d.getIsbn()), d.getEdicion(),
                fecha(d.getFechapub()), d.getCoda(), d.getCode());
        guardarRelaciones(codt, d, archivo);
        return buscar(codt);
    }

    @Transactional
    public TextoDTO modificar(Integer codt, TextoRequestDTO d, MultipartFile archivo) {
        buscar(codt);
        validarReferencias(d);
        jdbc.update("""
            UPDATE textos SET titulo=?, resumen=?, isbn=?, edicion=?, fechapub=?, coda=?, code=? WHERE codt=?""",
                d.getTitulo().trim(), vacio(d.getResumen()), vacio(d.getIsbn()), d.getEdicion(),
                fecha(d.getFechapub()), d.getCoda(), d.getCode(), codt);
        guardarRelaciones(codt, d, archivo);
        return buscar(codt);
    }

    @Transactional
    public void eliminar(Integer codt) { buscar(codt); jdbc.update("UPDATE textos SET estado=0 WHERE codt=?", codt); }

    @Transactional
    public void habilitar(Integer codt) { buscar(codt); jdbc.update("UPDATE textos SET estado=1 WHERE codt=?", codt); }

    // ---------- auxiliares ----------
    private void validarReferencias(TextoRequestDTO d) {
        if (cuenta("SELECT COUNT(*) FROM areas WHERE coda=?", d.getCoda()) == 0)
            throw new OperacionInvalidaException("El área no existe");
        if (cuenta("SELECT COUNT(*) FROM editoriales WHERE code=?", d.getCode()) == 0)
            throw new OperacionInvalidaException("La editorial no existe");
        if (cuenta("SELECT COUNT(*) FROM tipos WHERE codtipo=?", d.getCodtipo()) == 0)
            throw new OperacionInvalidaException("El tipo no existe");
    }

    /** Guarda ESCRIBEN y TIPOTEX (y el documento digital si el tipo tiene SW = 1). */
    private void guardarRelaciones(Integer codt, TextoRequestDTO d, MultipartFile archivo) {
        // --- ESCRIBEN ---
        jdbc.update("DELETE FROM escriben WHERE codt=?", codt);
        if (d.getAutores() != null) {
            for (Integer coda : new LinkedHashSet<>(d.getAutores())) {
                if (coda == null) continue;
                if (cuenta("SELECT COUNT(*) FROM autores WHERE coda=?", coda) == 0)
                    throw new OperacionInvalidaException("Un autor seleccionado no existe");
                jdbc.update("INSERT INTO escriben (coda, codt) VALUES (?,?)", coda, codt);
            }
        }

        // --- TIPOTEX ---
        List<String> previos = jdbc.queryForList("SELECT docum FROM tipotex WHERE codt=?", String.class, codt);
        String docum = previos.isEmpty() ? null : previos.get(0);
        jdbc.update("DELETE FROM tipotex WHERE codt=?", codt);

        Integer sw = jdbc.queryForObject("SELECT sw FROM tipos WHERE codtipo=?", Integer.class, d.getCodtipo());
        boolean digital = sw != null && sw == 1;
        String nuevoArchivo = null;
        if (!digital) {
            docum = null;
        } else if (archivo != null && !archivo.isEmpty()) {
            nuevoArchivo = nombreDocumento(codt, archivo);
            docum = nuevoArchivo;
        } else if (docum == null) {
            throw new OperacionInvalidaException("Este tipo requiere subir un documento digital");
        }
        jdbc.update("INSERT INTO tipotex (codt, codtipo, docum) VALUES (?,?,?)", codt, d.getCodtipo(), docum);

        if (nuevoArchivo != null) {
            try {
                Path dir = Paths.get(docsDir).toAbsolutePath().normalize();
                Files.createDirectories(dir);
                Files.copy(archivo.getInputStream(), dir.resolve(nuevoArchivo), StandardCopyOption.REPLACE_EXISTING);
            } catch (IOException e) {
                throw new OperacionInvalidaException("No se pudo guardar el documento digital");
            }
        }
    }

    private String nombreDocumento(Integer codt, MultipartFile archivo) {
        String orig = archivo.getOriginalFilename() == null ? "" : archivo.getOriginalFilename().toLowerCase();
        String ext = orig.contains(".") ? orig.substring(orig.lastIndexOf('.')) : "";
        if (!ext.matches("\\.(pdf|doc|docx|epub|txt|ppt|pptx)"))
            throw new OperacionInvalidaException("Formato no permitido (pdf, doc, docx, epub, txt, ppt, pptx)");
        return codt + "_" + System.currentTimeMillis() + ext;
    }

    private Date fecha(String s) {
        if (s == null || s.isBlank()) return null;
        try { return Date.valueOf(LocalDate.parse(s.trim())); }
        catch (DateTimeParseException e) { throw new OperacionInvalidaException("Fecha de publicación inválida"); }
    }

    private int cuenta(String sql, Object... args) {
        Integer n = jdbc.queryForObject(sql, Integer.class, args);
        return n == null ? 0 : n;
    }

    private String vacio(String s) { return (s == null || s.isBlank()) ? null : s.trim(); }
}
