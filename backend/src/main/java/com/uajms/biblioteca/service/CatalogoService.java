package com.uajms.biblioteca.service;

import com.uajms.biblioteca.exception.RecursoNoEncontradoException;
import com.uajms.biblioteca.model.Catalogo;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public abstract class CatalogoService<T extends Catalogo> {

    protected abstract JpaRepository<T, Integer> repo();
    protected abstract String nombreEntidad();
    protected abstract void copiar(T destino, T origen);

    public List<T> listar() { return repo().findAll(Sort.by("id")); }

    @Transactional
    public T crear(T t) { t.setId(null); t.setEstado(1); return repo().save(t); }

    @Transactional
    public T modificar(Integer id, T datos) {
        T t = buscar(id);
        copiar(t, datos);
        return repo().save(t);
    }

    @Transactional
    public void eliminar(Integer id) { T t = buscar(id); t.setEstado(0); repo().save(t); }

    @Transactional
    public void habilitar(Integer id) { T t = buscar(id); t.setEstado(1); repo().save(t); }

    private T buscar(Integer id) {
        return repo().findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(nombreEntidad() + " no encontrado"));
    }
}