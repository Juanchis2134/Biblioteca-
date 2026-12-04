package com.uajms.biblioteca.dto;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PersonaResponseDTO {
    private Integer codper;
    private String nombre, ap, am, genero, tipoper, foto, login;
    private Integer estado, cedula;
    private List<String> telefonos;
    private boolean tieneAcceso;
}