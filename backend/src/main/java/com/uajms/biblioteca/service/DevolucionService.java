package com.uajms.biblioteca.service;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.exception.*;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DevolucionService {

    private final JdbcTemplate jdbc;

    private static final String ESTUDIANTE = """
        (SELECT TRIM(CONCAT(COALESCE(p.ap,''),' ',COALESCE(p.am,''),' ',p.nombre))
           FROM datos d JOIN personas p ON p.codper = d.codper
          WHERE CAST(d.ci AS VARCHAR) = CAST(m.ci AS VARCHAR) LIMIT 1)""";

    // ---------- B-13: préstamos activos con su estado de devolución ----------
    public List<DevolPrestamoDTO> prestamos() {
        Map<Integer, List<Integer>> inv = new HashMap<>();
        jdbc.query("SELECT codp, codinv FROM dprestamo", rs -> {
            inv.computeIfAbsent(rs.getInt(1), k -> new ArrayList<>()).add(rs.getInt(2));
        });
        return jdbc.query("SELECT m.codp, m.fecha, m.fini, m.ffin, m.tipopres, m.estado, " + ESTUDIANTE + ", "
                + "(SELECT COUNT(*) FROM dprestamo dp WHERE dp.codp = m.codp AND dp.estado = 1) "
                + "FROM mprestamo m WHERE m.estado = 1 ORDER BY m.codp DESC",
            (rs, i) -> new DevolPrestamoDTO(rs.getInt(1), rs.getDate(2).toString(), rs.getDate(3).toString(),
                    rs.getDate(4).toString(), rs.getInt(5), rs.getInt(6), rs.getString(7), rs.getInt(8),
                    inv.getOrDefault(rs.getInt(1), List.of())));
    }

    /** Guarda MDEVOL + DDEVOL, pone DPRESTAMO.ESTADO=0 y libera el ejemplar. */
    @Transactional
    public void devolver(Integer codp, List<Integer> ejemplares, String login) {
        if (cuenta("SELECT COUNT(*) FROM mprestamo WHERE codp=? AND estado=1", codp) == 0)
            throw new RecursoNoEncontradoException("Préstamo no encontrado");
        Set<Integer> invs = new LinkedHashSet<>(ejemplares);
        for (Integer inv : invs) {
            if (cuenta("SELECT COUNT(*) FROM dprestamo WHERE codp=? AND codinv=? AND estado=1", codp, inv) == 0)
                throw new OperacionInvalidaException("El ejemplar " + inv + " no está pendiente de devolución");
        }
        Integer codd = jdbc.queryForObject("SELECT COALESCE(MAX(codd),0)+1 FROM mdevol", Integer.class);
        jdbc.update("INSERT INTO mdevol (codd, fecha, estado, login, codp) VALUES (?, CURRENT_DATE, 1, ?, ?)", codd, login, codp);
        for (Integer inv : invs) {
            jdbc.update("INSERT INTO ddevol (codd, codinv) VALUES (?,?)", codd, inv);
            jdbc.update("UPDATE dprestamo SET estado=0 WHERE codp=? AND codinv=?", codp, inv);
            jdbc.update("UPDATE ejemplares SET disponible=1 WHERE codinv=?", inv);
        }
    }

    // ---------- B-14: devoluciones ----------
    public List<DevolucionDTO> devoluciones() {
        return jdbc.query("SELECT v.codd, v.fecha, v.estado, v.codp, " + ESTUDIANTE
                + " FROM mdevol v JOIN mprestamo m ON m.codp = v.codp ORDER BY v.codd DESC",
            (rs, i) -> new DevolucionDTO(rs.getInt(1), rs.getDate(2).toString(), rs.getInt(3), rs.getInt(4), rs.getString(5)));
    }

    public List<String> detalle(Integer codd) {
        if (cuenta("SELECT COUNT(*) FROM mdevol WHERE codd=?", codd) == 0)
            throw new RecursoNoEncontradoException("Devolución no encontrada");
        return jdbc.query("""
            SELECT t.titulo || ' (' || dd.codinv || ')'
            FROM ddevol dd JOIN ejemplares e ON e.codinv = dd.codinv JOIN textos t ON t.codt = e.codt
            WHERE dd.codd=? ORDER BY dd.codinv""", (rs, i) -> rs.getString(1), codd);
    }

    /** Anula la devolución y vuelve los ejemplares a estado prestado. */
    @Transactional
    public void anular(Integer codd) {
        List<Integer> codps = jdbc.queryForList("SELECT codp FROM mdevol WHERE codd=? AND estado=1", Integer.class, codd);
        if (codps.isEmpty()) throw new RecursoNoEncontradoException("Devolución no encontrada o ya anulada");
        Integer codp = codps.get(0);
        if (cuenta("SELECT COUNT(*) FROM mprestamo WHERE codp=? AND estado=1", codp) == 0)
            throw new OperacionInvalidaException("El préstamo de esta devolución fue anulado");
        List<Integer> invs = jdbc.queryForList("SELECT codinv FROM ddevol WHERE codd=?", Integer.class, codd);
        for (Integer inv : invs) {
            if (cuenta("SELECT COUNT(*) FROM ejemplares WHERE codinv=? AND disponible=1 AND estado=1", inv) == 0)
                throw new OperacionInvalidaException("El ejemplar " + inv + " ya fue prestado nuevamente o fue dado de baja");
        }
        for (Integer inv : invs) {
            jdbc.update("UPDATE dprestamo SET estado=1 WHERE codp=? AND codinv=?", codp, inv);
            jdbc.update("UPDATE ejemplares SET disponible=0 WHERE codinv=?", inv);
        }
        jdbc.update("UPDATE mdevol SET estado=0 WHERE codd=?", codd);
    }

    private int cuenta(String sql, Object... a) {
        Integer n = jdbc.queryForObject(sql, Integer.class, a);
        return n == null ? 0 : n;
    }
}
