package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.model.Rol;
import com.uajms.biblioteca.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/roles")
@RequiredArgsConstructor
public class RolController extends CatalogoController<Rol> {
    private final RolService service;
    @Override protected CatalogoService<Rol> servicio() { return service; }
}
