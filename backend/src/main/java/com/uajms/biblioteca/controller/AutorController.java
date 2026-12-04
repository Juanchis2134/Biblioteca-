package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.model.Autor;
import com.uajms.biblioteca.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/autores")
@RequiredArgsConstructor
public class AutorController extends CatalogoController<Autor> {
    private final AutorService service;
    @Override protected CatalogoService<Autor> servicio() { return service; }
}
