package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.model.Menu;
import com.uajms.biblioteca.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/menus")
@RequiredArgsConstructor
public class MenuCatalogoController extends CatalogoController<Menu> {
    private final MenuCatalogoService service;
    @Override protected CatalogoService<Menu> servicio() { return service; }
}
