package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.service.PersonaService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/fotos")
@RequiredArgsConstructor
public class FotoController {
    private final PersonaService service;

    @GetMapping("/{nombre}")
    public ResponseEntity<Resource> ver(@PathVariable String nombre) {
        Resource r = service.cargarFoto(nombre);
        MediaType tipo = MediaTypeFactory.getMediaType(r).orElse(MediaType.APPLICATION_OCTET_STREAM);
        return ResponseEntity.ok().contentType(tipo).body(r);
    }
}
