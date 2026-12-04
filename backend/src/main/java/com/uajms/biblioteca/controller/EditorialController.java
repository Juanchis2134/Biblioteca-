package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.model.Editorial;
import com.uajms.biblioteca.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/editoriales")
@RequiredArgsConstructor
public class EditorialController extends CatalogoController<Editorial> {
    private final EditorialService service;
    @Override protected CatalogoService<Editorial> servicio() { return service; }
}
