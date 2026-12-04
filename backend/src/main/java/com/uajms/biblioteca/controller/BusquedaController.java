package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.service.BusquedaService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

/** Endpoints públicos (sin login): la pantalla B-20 es la presentación del sitio. */
@RestController
@RequiredArgsConstructor
public class BusquedaController {

    private final BusquedaService service;

    @GetMapping("/api/v1/busqueda")
    public List<TextoDTO> buscar(@RequestParam(required = false) String titulo, @RequestParam(required = false) String autor,
                                 @RequestParam(required = false) Integer coda, @RequestParam(required = false) Integer code,
                                 @RequestParam(required = false) Integer codtipo) {
        return service.buscar(titulo, autor, coda, code, codtipo);
    }

    @GetMapping("/api/v1/busqueda/filtros")
    public Map<String, List<ItemDTO>> filtros() { return service.filtros(); }

    @GetMapping("/api/v1/documentos/{codt}")
    public ResponseEntity<Resource> documento(@PathVariable Integer codt) {
        Resource r = service.documento(codt);
        MediaType tipo = MediaTypeFactory.getMediaType(r).orElse(MediaType.APPLICATION_OCTET_STREAM);
        return ResponseEntity.ok().contentType(tipo).header(HttpHeaders.CONTENT_DISPOSITION, "inline").body(r);
    }
}
