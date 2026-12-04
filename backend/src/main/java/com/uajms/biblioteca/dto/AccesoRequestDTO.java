package com.uajms.biblioteca.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class AccesoRequestDTO {
    @NotBlank(message = "El nombre de usuario es obligatorio") @Size(max = 15) private String login;
    @NotBlank(message = "El password es obligatorio") private String password;
    @NotBlank(message = "Debe repetir el password") private String repetir;
}