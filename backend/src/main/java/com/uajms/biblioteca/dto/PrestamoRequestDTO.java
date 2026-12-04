package com.uajms.biblioteca.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class PrestamoRequestDTO {
    @NotBlank(message = "La fecha es obligatoria") private String fecha;
    @NotBlank(message = "La fecha de inicio es obligatoria") private String fini;
    @NotBlank(message = "La fecha fin es obligatoria") private String ffin;
    @NotNull(message = "Seleccione el tipo de préstamo") @Min(1) @Max(2) private Integer tipopres;
    @NotNull(message = "Seleccione un estudiante") private Integer ci;
    @NotEmpty(message = "Debe seleccionar al menos un ejemplar") private List<Integer> ejemplares;
}
