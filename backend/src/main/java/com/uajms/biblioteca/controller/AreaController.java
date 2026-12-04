package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.model.Area;
import com.uajms.biblioteca.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/areas")
@RequiredArgsConstructor
public class AreaController extends CatalogoController<Area> {
    private final AreaService service;
    @Override protected CatalogoService<Area> servicio() { return service; }
}