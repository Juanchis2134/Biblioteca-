package com.uajms.biblioteca.service;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.exception.RecursoNoEncontradoException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.nio.file.*;
import java.util.*;

/** B-20: búsqueda pública de textos digitales (TIPOS.SW = 1) y visualización del documento. */
@Service
@RequiredArgsConstructor
public class BusquedaService {

    private final TextoService textos;
    private final JdbcTemplate jdbc;

    @Value("${app.docs.dir:uploads/docs}")
    private String docsDir;

    public List<TextoDTO> buscar(String titulo, String autor, Integer coda, Integer code, Integer codtipo) {
        String t = titulo == null ? "" : titulo.trim().toLowerCase();
        String a = autor == null ? "" : autor.trim().toLowerCase();
        return textos.listar().stream()
            .filter(x -> x.estado() == 1 && x.sw() != null && x.sw() == 1 && x.docum() != null)
            .filter(x -> x.titulo().toLowerCase().contains(t))
            .filter(x -> a.isEmpty() || x.autores().stream().anyMatch(au -> au.nombre().toLowerCase().contains(a)))
            .filter(x -> coda == null || x.coda().equals(coda))
            .filter(x -> code == null || x.code().equals(code))
            .filter(x -> codtipo == null || (x.codtipo() != null && x.codtipo().equals(codtipo)))
            .toList();
    }

    public Map<String, List<ItemDTO>> filtros() {
        Map<String, List<ItemDTO>> m = new LinkedHashMap<>();
        m.put("areas", jdbc.query("SELECT CAST(coda AS VARCHAR), nombre FROM areas WHERE estado=1 ORDER BY nombre",
                (rs, i) -> new ItemDTO(rs.getString(1), rs.getString(2))));
        m.put("editoriales", jdbc.query("SELECT CAST(code AS VARCHAR), nombre FROM editoriales WHERE estado=1 ORDER BY nombre",
                (rs, i) -> new ItemDTO(rs.getString(1), rs.getString(2))));
        m.put("tipos", jdbc.query("SELECT CAST(codtipo AS VARCHAR), nombre FROM tipos WHERE estado=1 AND sw=1 ORDER BY nombre",
                (rs, i) -> new ItemDTO(rs.getString(1), rs.getString(2))));
        return m;
    }

    public Resource documento(Integer codt) {
        List<String> l = jdbc.queryForList("""
            SELECT tx.docum FROM tipotex tx JOIN textos t ON t.codt = tx.codt
            WHERE tx.codt=? AND t.estado=1 AND tx.docum IS NOT NULL""", String.class, codt);
        if (l.isEmpty()) throw new RecursoNoEncontradoException("Documento no encontrado");
        try {
            Path dir = Paths.get(docsDir).toAbsolutePath().normalize();
            Path f = dir.resolve(l.get(0)).normalize();
            if (!f.startsWith(dir) || !Files.exists(f)) throw new RecursoNoEncontradoException("Documento no encontrado");
            return new UrlResource(f.toUri());
        } catch (java.net.MalformedURLException e) {
            throw new RecursoNoEncontradoException("Documento no encontrado");
        }
    }
}
