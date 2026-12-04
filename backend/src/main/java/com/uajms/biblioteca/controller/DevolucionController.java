package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.service.DevolucionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/devoluciones")
@RequiredArgsConstructor
public class DevolucionController {

    private final DevolucionService service;

    @GetMapping("/prestamos") public List<DevolPrestamoDTO> prestamos() { return service.prestamos(); }

    @PostMapping("/prestamos/{codp}")
    @ResponseStatus(HttpStatus.CREATED)
    public void devolver(@PathVariable Integer codp, @Valid @RequestBody DevolucionRequestDTO d, Authentication auth) {
        service.devolver(codp, d.getEjemplares(), auth.getName());
    }

    @GetMapping public List<DevolucionDTO> devoluciones() { return service.devoluciones(); }
    @GetMapping("/{codd}/detalle") public List<String> detalle(@PathVariable Integer codd) { return service.detalle(codd); }

    @DeleteMapping("/{codd}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void anular(@PathVariable Integer codd) { service.anular(codd); }
}
