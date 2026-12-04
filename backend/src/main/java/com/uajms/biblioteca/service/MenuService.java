package com.uajms.biblioteca.service;

import com.uajms.biblioteca.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
@RequiredArgsConstructor
public class MenuService {
    private final JdbcTemplate jdbc;

    public List<RolDTO> roles(String login) {
        return jdbc.query("""
            SELECT r.codr, r.nombre FROM roles r JOIN rolusu ru ON ru.codr = r.codr
            WHERE ru.login = ? AND r.estado = 1 ORDER BY r.codr""",
            (rs, i) -> new RolDTO(rs.getInt(1), rs.getString(2)), login);
    }

    public List<MenuDTO> menus(Integer codr) {
        List<MenuDTO> menus = jdbc.query("""
            SELECT m.codm, m.nombre FROM menus m JOIN rolme rm ON rm.codm = m.codm
            WHERE rm.codr = ? AND m.estado = 1 ORDER BY m.codm""",
            (rs, i) -> new MenuDTO(rs.getInt(1), rs.getString(2), new ArrayList<>()), codr);
        for (MenuDTO m : menus) {
            m.procesos().addAll(jdbc.query("""
                SELECT p.codp, p.nombre, p.enlace FROM procesos p JOIN mepro mp ON mp.codp = p.codp
                WHERE mp.codm = ? AND p.estado = 1 ORDER BY p.codp""",
                (rs, i) -> new ProcesoDTO(rs.getInt(1), rs.getString(2), rs.getString(3)), m.codm()));
        }
        return menus;
    }
}