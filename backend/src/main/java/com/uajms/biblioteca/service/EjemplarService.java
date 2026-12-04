package com.uajms.biblioteca.service;

import com.uajms.biblioteca.dto.EjemplarDTO;
import com.uajms.biblioteca.exception.*;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EjemplarService {

    private final JdbcTemplate jdbc;

    public List<EjemplarDTO> listar(Integer codt) {
        return jdbc.query("SELECT codinv, disponible, estado, codt FROM ejemplares WHERE codt=? ORDER BY codinv",
                (rs, i) -> new EjemplarDTO(rs.getInt(1), rs.getInt(2), rs.getInt(3), rs.getInt(4)), codt);
    }

    private void existeTexto(Integer codt) {
        if (cuenta("SELECT COUNT(*) FROM textos WHERE codt=?", codt) == 0)
            throw new RecursoNoEncontradoException("Texto no encontrado");
    }
    private void existeEjemplar(Integer codinv) {
        if (cuenta("SELECT COUNT(*) FROM ejemplares WHERE codinv=?", codinv) == 0)
            throw new RecursoNoEncontradoException("Ejemplar no encontrado");
    }
    private int cuenta(String sql, Object... a) {
        Integer n = jdbc.queryForObject(sql, Integer.class, a);
        return n == null ? 0 : n;
    }

    @Transactional
    public void crear(Integer codt, Integer codinv, Integer cantidad, String login) {
        existeTexto(codt);
        int n = (cantidad == null || cantidad < 1) ? 1 : cantidad;
        // valida TODOS los números antes de insertar (si uno existe, no se guarda ninguno)
        for (int i = 0; i < n; i++) {
            int inv = codinv + i;
            if (cuenta("SELECT COUNT(*) FROM ejemplares WHERE codinv=?", inv) > 0)
                throw new OperacionInvalidaException("El Nro. de inventario " + inv + " ya existe");
        }
        for (int i = 0; i < n; i++) {
            jdbc.update("INSERT INTO ejemplares (codinv, disponible, estado, codt, per_resp) VALUES (?,1,1,?,?)",
                    codinv + i, codt, login);
        }
    }

    @Transactional
    public void modificar(Integer anterior, Integer nuevo) {
        existeEjemplar(anterior);
        if (!anterior.equals(nuevo) && cuenta("SELECT COUNT(*) FROM ejemplares WHERE codinv=?", nuevo) > 0)
            throw new OperacionInvalidaException("El Nro. de inventario " + nuevo + " ya existe");
        try {
            jdbc.update("UPDATE ejemplares SET codinv=? WHERE codinv=?", nuevo, anterior);
        } catch (DataIntegrityViolationException e) {
            throw new OperacionInvalidaException("No se puede cambiar el Nro. de inventario: el ejemplar ya tiene préstamos");
        }
    }

    @Transactional
    public void eliminar(Integer codinv, String login) {
        existeEjemplar(codinv);
        jdbc.update("UPDATE ejemplares SET estado=0, per_anula=? WHERE codinv=?", login, codinv);
    }

    @Transactional
    public void habilitar(Integer codinv) {
        existeEjemplar(codinv);
        jdbc.update("UPDATE ejemplares SET estado=1, per_anula=NULL WHERE codinv=?", codinv);
    }
}
