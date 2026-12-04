package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.service.AsignacionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/asignaciones")
@RequiredArgsConstructor
public class AsignacionController {

    private final AsignacionService service;

    @GetMapping("/{tipo}/izquierda") public List<ItemDTO> izquierda(@PathVariable String tipo) { return service.izquierda(tipo); }
    @GetMapping("/{tipo}/derecha") public List<ItemDTO> derecha(@PathVariable String tipo) { return service.derecha(tipo); }
    @GetMapping("/{tipo}/{idIzq}") public List<String> asignados(@PathVariable String tipo, @PathVariable String idIzq) { return service.asignados(tipo, idIzq); }

    @PutMapping("/{tipo}/{idIzq}/{idDer}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void asignar(@PathVariable String tipo, @PathVariable String idIzq, @PathVariable String idDer,
                        @Valid @RequestBody AsignacionRequestDTO d) {
        service.asignar(tipo, idIzq, idDer, d.getAsignado());
    }
}
