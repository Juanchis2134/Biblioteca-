package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.service.TextoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/v1/textos")
@RequiredArgsConstructor
public class TextoController {

    private final TextoService service;

    @GetMapping
    public List<TextoDTO> listar() { return service.listar(); }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public TextoDTO crear(@Valid @RequestPart("datos") TextoRequestDTO datos,
                          @RequestPart(value = "archivo", required = false) MultipartFile archivo) {
        return service.crear(datos, archivo);
    }

    @PutMapping(value = "/{codt}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public TextoDTO modificar(@PathVariable Integer codt, @Valid @RequestPart("datos") TextoRequestDTO datos,
                              @RequestPart(value = "archivo", required = false) MultipartFile archivo) {
        return service.modificar(codt, datos, archivo);
    }

    @DeleteMapping("/{codt}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Integer codt) { service.eliminar(codt); }

    @PutMapping("/{codt}/habilitar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void habilitar(@PathVariable Integer codt) { service.habilitar(codt); }
}
