package com.uajms.biblioteca.controller;

import com.uajms.biblioteca.dto.*;
import com.uajms.biblioteca.exception.OperacionInvalidaException;
import com.uajms.biblioteca.service.MenuService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/menu")
@RequiredArgsConstructor
public class MenuController {
    private final MenuService service;

    @GetMapping("/roles")
    public List<RolDTO> roles(Authentication auth) { return service.roles(auth.getName()); }

    @GetMapping("/roles/{codr}")
    public List<MenuDTO> menus(Authentication auth, @PathVariable Integer codr) {
        boolean suyo = service.roles(auth.getName()).stream().anyMatch(r -> r.codr().equals(codr));
        if (!suyo) throw new OperacionInvalidaException("El rol no pertenece al usuario");
        return service.menus(codr);
    }
}
