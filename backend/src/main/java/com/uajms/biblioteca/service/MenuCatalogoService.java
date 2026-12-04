package com.uajms.biblioteca.service;

import com.uajms.biblioteca.model.Menu;
import com.uajms.biblioteca.repository.MenuRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MenuCatalogoService extends CatalogoService<Menu> {
    private final MenuRepository repository;

    @Override protected JpaRepository<Menu, Integer> repo() { return repository; }
    @Override protected String nombreEntidad() { return "Menú"; }
    @Override protected void copiar(Menu d, Menu o) { d.setNombre(o.getNombre().trim()); }
}
