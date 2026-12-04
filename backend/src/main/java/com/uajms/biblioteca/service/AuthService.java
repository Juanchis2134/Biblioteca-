package com.uajms.biblioteca.service;

import com.uajms.biblioteca.dto.AuthResponseDTO;
import com.uajms.biblioteca.dto.LoginRequestDTO;
import com.uajms.biblioteca.exception.CredencialesInvalidasException;
import com.uajms.biblioteca.model.Usuario;
import com.uajms.biblioteca.repository.DatosRepository;
import com.uajms.biblioteca.repository.UsuarioRepository;
import com.uajms.biblioteca.security.JwtUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@Slf4j
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private DatosRepository datosRepository;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private JdbcTemplate jdbc;

    public AuthResponseDTO login(LoginRequestDTO loginDTO) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginDTO.getUsername(), loginDTO.getPassword())
            );

            String token = jwtUtils.generateToken(authentication.getName());

            Usuario usuario = usuarioRepository.findByLogin(loginDTO.getUsername())
                    .orElseThrow(() -> new CredencialesInvalidasException("Usuario o contraseña incorrectos."));

            String nombreCompleto = usuario.getPersona().getNombre() + " " + usuario.getPersona().getAp();

            String cedula = datosRepository.findByCodper(usuario.getPersona().getCodper())
                    .map(d -> String.valueOf(d.getCi()))
                    .orElse("");

            Integer cantTelefonos = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM telefonos WHERE codper = ?",
                    Integer.class, usuario.getPersona().getCodper());

            return AuthResponseDTO.builder()
                    .fecha(LocalDate.now().toString())
                    .cedula(cedula)
                    .user(nombreCompleto)
                    .token(token)
                    .username(authentication.getName())
                    .telefonos(cantTelefonos)
                    .build();

        } catch (BadCredentialsException e) {
            log.warn("Intento de login fallido para el usuario '{}'", loginDTO.getUsername());
            throw new CredencialesInvalidasException("Usuario o contraseña incorrectos.");
        }
    }
}