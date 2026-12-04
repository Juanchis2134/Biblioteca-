package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.service.PersonaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/v1/personas")
@RequiredArgsConstructor
public class PersonaController {

    private final PersonaService service;

    @GetMapping
    public List<PersonaResponseDTO> listar() { return service.listar(); }

    @GetMapping("/perfil")
    public PersonaResponseDTO perfil(Authentication auth) { return service.perfil(auth.getName()); }

    @PostMapping("/perfil/foto")
    public PersonaResponseDTO fotoPerfil(Authentication auth, @RequestParam("archivo") MultipartFile archivo) {
        return service.guardarFoto(service.codperDe(auth.getName()), archivo);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PersonaResponseDTO crear(@Valid @RequestBody PersonaRequestDTO d) { return service.crear(d); }

    @PutMapping("/{codper}")
    public PersonaResponseDTO modificar(@PathVariable Integer codper, @Valid @RequestBody PersonaRequestDTO d) {
        return service.modificar(codper, d);
    }

    @DeleteMapping("/{codper}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Integer codper) { service.eliminar(codper); }

    @PutMapping("/{codper}/habilitar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void habilitar(@PathVariable Integer codper) { service.habilitar(codper); }

    @PostMapping("/{codper}/foto")
    public PersonaResponseDTO foto(@PathVariable Integer codper, @RequestParam("archivo") MultipartFile archivo) {
        return service.guardarFoto(codper, archivo);
    }

    @PostMapping("/{codper}/acceso")
    @ResponseStatus(HttpStatus.CREATED)
    public PersonaResponseDTO asignarAcceso(@PathVariable Integer codper, @Valid @RequestBody AccesoRequestDTO d) {
        return service.asignarAcceso(codper, d);
    }

    @PutMapping("/{codper}/acceso")
    public PersonaResponseDTO modificarAcceso(@PathVariable Integer codper, @Valid @RequestBody AccesoRequestDTO d) {
        return service.modificarAcceso(codper, d);
    }
}