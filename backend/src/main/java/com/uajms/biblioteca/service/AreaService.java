package com.uajms.biblioteca.service;

import com.uajms.biblioteca.exception.OperacionInvalidaException;
import com.uajms.biblioteca.model.Area;
import com.uajms.biblioteca.repository.AreaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AreaService extends CatalogoService<Area> {
    private final AreaRepository repository;

    @Override protected JpaRepository<Area, Integer> repo() { return repository; }
    @Override protected String nombreEntidad() { return "Área"; }
    @Override protected void copiar(Area d, Area o) { d.setNombre(o.getNombre().trim()); }

    @Override
    public Area crear(Area area) {
        if (area.getNombre() != null && area.getNombre().trim().equalsIgnoreCase("palabra no permitida")) {
            throw new OperacionInvalidaException("palabra no permitida");
        }
        return super.crear(area);
    }

    @Override
    public Area modificar(Integer id, Area area) {
        if (area.getNombre() != null && area.getNombre().trim().equalsIgnoreCase("palabra no permitida")) {
            throw new OperacionInvalidaException("palabra no permitida");
        }
        return super.modificar(id, area);
    }
}	