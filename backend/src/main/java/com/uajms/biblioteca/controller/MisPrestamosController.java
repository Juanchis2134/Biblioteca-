package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.dto.MiPrestamoDTO;
import com.uajms.biblioteca.service.MisPrestamosService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/mis-prestamos")
@RequiredArgsConstructor
public class MisPrestamosController {

    private final MisPrestamosService service;

    @GetMapping
    public List<MiPrestamoDTO> listar(Authentication auth) { return service.listar(auth.getName()); }
}
