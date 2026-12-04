package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.service.PrestamoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/prestamos")
@RequiredArgsConstructor
public class PrestamoController {

    private final PrestamoService service;

    @GetMapping public List<PrestamoDTO> listar() { return service.listar(); }
    @GetMapping("/{codp}/detalle") public List<PrestamoDetalleDTO> detalle(@PathVariable Integer codp) { return service.detalle(codp); }
    @GetMapping("/ejemplares-libres") public List<PrestamoDetalleDTO> libres() { return service.libres(); }
    @GetMapping("/estudiantes") public List<EstudianteDTO> estudiantes() { return service.estudiantes(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public void crear(@Valid @RequestBody PrestamoRequestDTO d, Authentication auth) { service.crear(d, auth.getName()); }

    @DeleteMapping("/{codp}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Integer codp) { service.eliminar(codp); }
}
