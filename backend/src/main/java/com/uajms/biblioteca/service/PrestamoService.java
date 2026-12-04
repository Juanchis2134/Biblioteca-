package com.uajms.biblioteca.service;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.exception.*;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Date;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
@RequiredArgsConstructor
public class PrestamoService {

    private final JdbcTemplate jdbc;

    /** Tipo real de la columna MPRESTAMO.CI (entero o texto) para insertar sin errores de tipo. */
    private String tipoCi() {
        List<String> t = jdbc.queryForList("""
            SELECT data_type FROM information_schema.columns
            WHERE table_name='mprestamo' AND column_name='ci'""", String.class);
        return !t.isEmpty() && t.get(0).toLowerCase().contains("int") ? "INTEGER" : "VARCHAR";
    }

    public List<PrestamoDTO> listar() {
        return jdbc.query("""
            SELECT m.codp, m.fecha, m.fini, m.ffin, m.tipopres, m.estado, CAST(m.ci AS VARCHAR),
                   TRIM(CONCAT(COALESCE(p.ap,''),' ',COALESCE(p.am,''),' ',p.nombre))
            FROM mprestamo m
              LEFT JOIN datos d ON CAST(d.ci AS VARCHAR) = CAST(m.ci AS VARCHAR)
              LEFT JOIN personas p ON p.codper = d.codper
            ORDER BY m.codp DESC""",
            (rs, i) -> new PrestamoDTO(rs.getInt(1), rs.getDate(2).toString(), rs.getDate(3).toString(),
                    rs.getDate(4).toString(), rs.getInt(5), rs.getInt(6), rs.getString(7), rs.getString(8)));
    }

    public List<PrestamoDetalleDTO> detalle(Integer codp) {
        existe(codp);
        return jdbc.query("""
            SELECT dp.codinv, t.titulo, dp.estado
            FROM dprestamo dp JOIN ejemplares e ON e.codinv = dp.codinv JOIN textos t ON t.codt = e.codt
            WHERE dp.codp=? ORDER BY dp.codinv""",
            (rs, i) -> new PrestamoDetalleDTO(rs.getInt(1), rs.getString(2), rs.getInt(3)), codp);
    }

    /** Ejemplares LIBRES y activos para las listas de cada fila. */
    public List<PrestamoDetalleDTO> libres() {
        return jdbc.query("""
            SELECT e.codinv, t.titulo, 1 FROM ejemplares e JOIN textos t ON t.codt = e.codt
            WHERE e.estado=1 AND e.disponible=1 ORDER BY t.titulo, e.codinv""",
            (rs, i) -> new PrestamoDetalleDTO(rs.getInt(1), rs.getString(2), rs.getInt(3)));
    }

    public List<EstudianteDTO> estudiantes() {
        return jdbc.query("""
            SELECT d.ci, TRIM(CONCAT(COALESCE(p.ap,''),' ',COALESCE(p.am,''),' ',p.nombre))
            FROM datos d JOIN personas p ON p.codper = d.codper
            WHERE p.estado=1 AND d.ci IS NOT NULL ORDER BY p.ap, p.am, p.nombre""",
            (rs, i) -> new EstudianteDTO(rs.getInt(1), rs.getString(2)));
    }

    @Transactional
    public void crear(PrestamoRequestDTO d, String login) {
        Date fecha = fecha(d.getFecha()), fini = fecha(d.getFini()), ffin = fecha(d.getFfin());
        if (ffin.before(fini)) throw new OperacionInvalidaException("La fecha fin no puede ser anterior a la fecha de inicio");
        if (cuenta("SELECT COUNT(*) FROM datos WHERE ci=?", d.getCi()) == 0)
            throw new OperacionInvalidaException("El estudiante no existe");

        Set<Integer> invs = new LinkedHashSet<>(d.getEjemplares());
        for (Integer inv : invs) {
            if (inv == null) throw new OperacionInvalidaException("Hay filas sin ejemplar seleccionado");
            if (cuenta("SELECT COUNT(*) FROM ejemplares WHERE codinv=? AND estado=1 AND disponible=1", inv) == 0)
                throw new OperacionInvalidaException("El ejemplar " + inv + " no está libre");
        }
        Integer codp = jdbc.queryForObject("SELECT COALESCE(MAX(codp),0)+1 FROM mprestamo", Integer.class);
        jdbc.update("INSERT INTO mprestamo (codp, fecha, fini, ffin, tipopres, estado, ci, login) VALUES (?,?,?,?,?,1,CAST(? AS "
                + tipoCi() + "),?)", codp, fecha, fini, ffin, d.getTipopres(), String.valueOf(d.getCi()), login);
        for (Integer inv : invs) {
            jdbc.update("INSERT INTO dprestamo (codp, codinv, estado) VALUES (?,?,1)", codp, inv);
            jdbc.update("UPDATE ejemplares SET disponible=0 WHERE codinv=?", inv);
        }
    }

    /** Eliminación lógica: anula el préstamo y libera los ejemplares que seguían prestados. */
    @Transactional
    public void eliminar(Integer codp) {
        existe(codp);
        jdbc.update("""
            UPDATE ejemplares SET disponible=1
            WHERE codinv IN (SELECT codinv FROM dprestamo WHERE codp=? AND estado=1)""", codp);
        jdbc.update("UPDATE dprestamo SET estado=0 WHERE codp=?", codp);
        jdbc.update("UPDATE mprestamo SET estado=0 WHERE codp=?", codp);
    }

    private void existe(Integer codp) {
        if (cuenta("SELECT COUNT(*) FROM mprestamo WHERE codp=?", codp) == 0)
            throw new RecursoNoEncontradoException("Préstamo no encontrado");
    }
    private Date fecha(String s) {
        try { return Date.valueOf(LocalDate.parse(s.trim())); }
        catch (DateTimeParseException e) { throw new OperacionInvalidaException("Fecha inválida"); }
    }
    private int cuenta(String sql, Object... a) {
        Integer n = jdbc.queryForObject(sql, Integer.class, a);
        return n == null ? 0 : n;
    }
}
