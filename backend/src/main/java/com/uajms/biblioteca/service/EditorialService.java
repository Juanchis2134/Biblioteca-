package com.uajms.biblioteca.service;

import com.uajms.biblioteca.model.Editorial;
import com.uajms.biblioteca.repository.EditorialRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EditorialService extends CatalogoService<Editorial> {
    private final EditorialRepository repository;
    @Override protected JpaRepository<Editorial, Integer> repo() { return repository; }
    @Override protected String nombreEntidad() { return "Editorial"; }
    @Override protected void copiar(Editorial d, Editorial o) { d.setNombre(o.getNombre().trim()); }
}