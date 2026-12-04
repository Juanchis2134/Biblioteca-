package com.uajms.biblioteca.service;

import com.uajms.biblioteca.model.Tipo;
import com.uajms.biblioteca.repository.TipoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TipoService extends CatalogoService<Tipo> {
    private final TipoRepository repository;
    @Override protected JpaRepository<Tipo, Integer> repo() { return repository; }
    @Override protected String nombreEntidad() { return "Tipo"; }
    @Override protected void copiar(Tipo d, Tipo o) {
        d.setNombre(o.getNombre().trim());
        d.setSw(o.getSw() == null ? 0 : o.getSw());
    }
}
