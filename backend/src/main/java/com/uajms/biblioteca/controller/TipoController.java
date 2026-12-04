package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.model.Tipo;
import com.uajms.biblioteca.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/tipos")
@RequiredArgsConstructor
public class TipoController extends CatalogoController<Tipo> {
    private final TipoService service;
    @Override protected CatalogoService<Tipo> servicio() { return service; }
}
