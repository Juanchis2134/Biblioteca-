package com.uajms.biblioteca.service;

import com.uajms.biblioteca.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.util.*;

/** Sección 8 (app móvil): préstamos del usuario conectado, cada uno con sus libros. */
@Service
@RequiredArgsConstructor
public class MisPrestamosService {

    private final JdbcTemplate jdbc;

    public List<MiPrestamoDTO> listar(String login) {
        Map<Integer, List<PrestamoDetalleDTO>> libros = new HashMap<>();
        jdbc.query("""
            SELECT dp.codp, dp.codinv, t.titulo, dp.estado
            FROM dprestamo dp JOIN ejemplares e ON e.codinv = dp.codinv JOIN textos t ON t.codt = e.codt
            ORDER BY dp.codinv""", rs -> {
                libros.computeIfAbsent(rs.getInt(1), k -> new ArrayList<>())
                      .add(new PrestamoDetalleDTO(rs.getInt(2), rs.getString(3), rs.getInt(4)));
            });
        return jdbc.query("""
            SELECT m.codp, m.fecha, m.fini, m.ffin, m.tipopres
            FROM mprestamo m
              JOIN datos d ON CAST(d.ci AS VARCHAR) = CAST(m.ci AS VARCHAR)
              JOIN usuarios u ON u.codper = d.codper
            WHERE u.login = ? AND m.estado = 1
            ORDER BY m.codp DESC""",
            (rs, i) -> new MiPrestamoDTO(rs.getInt(1), rs.getDate(2).toString(), rs.getDate(3).toString(),
                    rs.getDate(4).toString(), rs.getInt(5), libros.getOrDefault(rs.getInt(1), List.of())), login);
    }
}
