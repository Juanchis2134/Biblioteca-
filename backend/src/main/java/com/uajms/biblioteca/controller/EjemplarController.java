package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.service.EjemplarService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/ejemplares")
@RequiredArgsConstructor
public class EjemplarController {

    private final EjemplarService service;

    @GetMapping("/texto/{codt}")
    public List<EjemplarDTO> listar(@PathVariable Integer codt) { return service.listar(codt); }

    @PostMapping("/texto/{codt}")
    @ResponseStatus(HttpStatus.CREATED)
    public void crear(@PathVariable Integer codt, @Valid @RequestBody EjemplarRequestDTO d, Authentication auth) {
        service.crear(codt, d.getCodinv(), d.getCantidad() == null ? 1 : d.getCantidad(), auth.getName());
    }

    @PutMapping("/{codinv}")
    public void modificar(@PathVariable Integer codinv, @Valid @RequestBody EjemplarRequestDTO d) {
        service.modificar(codinv, d.getCodinv());
    }

    @DeleteMapping("/{codinv}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Integer codinv, Authentication auth) { service.eliminar(codinv, auth.getName()); }

    @PutMapping("/{codinv}/habilitar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void habilitar(@PathVariable Integer codinv) { service.habilitar(codinv); }
}
