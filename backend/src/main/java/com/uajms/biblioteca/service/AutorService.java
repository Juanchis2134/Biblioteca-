package com.uajms.biblioteca.service;

import com.uajms.biblioteca.model.Autor;
import com.uajms.biblioteca.repository.AutorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AutorService extends CatalogoService<Autor> {
    private final AutorRepository repository;
    @Override protected JpaRepository<Autor, Integer> repo() { return repository; }
    @Override protected String nombreEntidad() { return "Autor"; }
    @Override protected void copiar(Autor d, Autor o) {
        d.setNombre(o.getNombre().trim()); d.setAp(o.getAp()); d.setAm(o.getAm()); d.setGenero(o.getGenero());
    }
}