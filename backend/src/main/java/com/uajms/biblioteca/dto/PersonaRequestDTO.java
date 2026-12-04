package com.uajms.biblioteca.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class PersonaRequestDTO {
    private Integer cedula;
    @NotBlank(message = "El nombre es obligatorio") @Size(max = 60) private String nombre;
    @Size(max = 40) private String ap;
    @Size(max = 40) private String am;
    @NotBlank(message = "El género es obligatorio") @Pattern(regexp = "[MF]") private String genero;
    @NotBlank(message = "El tipo de personal es obligatorio") @Pattern(regexp = "[AP]") private String tipoper;
    private List<String> telefonos;
}