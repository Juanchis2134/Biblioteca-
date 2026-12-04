package com.uajms.biblioteca.service;

import com.uajms.biblioteca.dto.ItemDTO;
import com.uajms.biblioteca.exception.*;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

/** B-17 (menu-procesos / MEPRO), B-18 (rol-menus / ROLME) y B-19 (usuario-roles / ROLUSU). */
@Service
@RequiredArgsConstructor
public class AsignacionService {

    private final JdbcTemplate jdbc;

    private record Cfg(String izqSql, String derSql, String tabla, String colIzq, String colDer, String tipoIzq, String tipoDer) {}

    private static final String PERSONA = "TRIM(CONCAT(COALESCE(p.ap,''),' ',COALESCE(p.am,''),' ',p.nombre))";

    private Cfg cfg(String tipo) {
        return switch (tipo) {
            case "menu-procesos" -> new Cfg(
                "SELECT CAST(codm AS VARCHAR), nombre FROM menus WHERE estado=1 ORDER BY nombre",
                "SELECT CAST(codp AS VARCHAR), nombre FROM procesos WHERE estado=1 ORDER BY nombre",
                "mepro", "codm", "codp", "INTEGER", "INTEGER");
            case "rol-menus" -> new Cfg(
                "SELECT CAST(codr AS VARCHAR), nombre FROM roles WHERE estado=1 ORDER BY nombre",
                "SELECT CAST(codm AS VARCHAR), nombre FROM menus WHERE estado=1 ORDER BY nombre",
                "rolme", "codr", "codm", "INTEGER", "INTEGER");
            case "usuario-roles" -> new Cfg(
                "SELECT u.login, " + PERSONA + " || ' (' || u.login || ')' FROM usuarios u JOIN personas p ON p.codper=u.codper "
                    + "WHERE u.estado=1 ORDER BY p.ap, p.am, p.nombre",
                "SELECT CAST(codr AS VARCHAR), nombre FROM roles WHERE estado=1 ORDER BY nombre",
                "rolusu", "login", "codr", "VARCHAR", "INTEGER");
            default -> throw new RecursoNoEncontradoException("Asignación no válida");
        };
    }

    private List<ItemDTO> items(String sql) {
        return jdbc.query(sql, (rs, i) -> new ItemDTO(rs.getString(1), rs.getString(2)));
    }

    public List<ItemDTO> izquierda(String tipo) { return items(cfg(tipo).izqSql()); }
    public List<ItemDTO> derecha(String tipo) { return items(cfg(tipo).derSql()); }

    public List<String> asignados(String tipo, String idIzq) {
        Cfg c = cfg(tipo);
        return jdbc.queryForList("SELECT CAST(" + c.colDer() + " AS VARCHAR) FROM " + c.tabla()
                + " WHERE CAST(" + c.colIzq() + " AS VARCHAR) = ?", String.class, idIzq);
    }

    /** Marcar = INSERT en la tabla de relación; desmarcar = DELETE (se guarda al instante). */
    @Transactional
    public void asignar(String tipo, String idIzq, String idDer, boolean asignado) {
        Cfg c = cfg(tipo);
        if (items(c.izqSql()).stream().noneMatch(x -> x.id().equals(idIzq)) || items(c.derSql()).stream().noneMatch(x -> x.id().equals(idDer)))
            throw new RecursoNoEncontradoException("Elemento no encontrado");
        String where = " WHERE CAST(" + c.colIzq() + " AS VARCHAR) = ? AND CAST(" + c.colDer() + " AS VARCHAR) = ?";
        if (asignado) {
            Integer n = jdbc.queryForObject("SELECT COUNT(*) FROM " + c.tabla() + where, Integer.class, idIzq, idDer);
            if (n != null && n == 0)
                jdbc.update("INSERT INTO " + c.tabla() + " (" + c.colIzq() + ", " + c.colDer() + ") VALUES (CAST(? AS "
                        + c.tipoIzq() + "), CAST(? AS " + c.tipoDer() + "))", idIzq, idDer);
        } else {
            jdbc.update("DELETE FROM " + c.tabla() + where, idIzq, idDer);
        }
    }
}
