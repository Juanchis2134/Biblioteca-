package com.uajms.biblioteca.service;

import com.uajms.biblioteca.model.Rol;
import com.uajms.biblioteca.repository.RolRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RolService extends CatalogoService<Rol> {
    private final RolRepository repository;

    @Override protected JpaRepository<Rol, Integer> repo() { return repository; }
    @Override protected String nombreEntidad() { return "Rol"; }
    @Override protected void copiar(Rol d, Rol o) { d.setNombre(o.getNombre().trim()); }
}
