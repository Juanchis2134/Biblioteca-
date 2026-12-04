package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.model.Catalogo;
import com.uajms.biblioteca.service.CatalogoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

public abstract class CatalogoController<T extends Catalogo> {

    protected abstract CatalogoService<T> servicio();

    @GetMapping
    public List<T> listar() { return servicio().listar(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public T crear(@Valid @RequestBody T t) { return servicio().crear(t); }

    @PutMapping("/{id}")
    public T modificar(@PathVariable Integer id, @Valid @RequestBody T t) { return servicio().modificar(id, t); }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Integer id) { servicio().eliminar(id); }

    @PutMapping("/{id}/habilitar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void habilitar(@PathVariable Integer id) { servicio().habilitar(id); }
}