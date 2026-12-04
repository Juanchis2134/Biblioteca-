package com.uajms.biblioteca.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class EjemplarRequestDTO {
    @NotNull(message = "El Nro. de inventario es obligatorio")
    @Positive(message = "El Nro. de inventario debe ser mayor a 0")
    private Integer codinv;

    @Min(value = 1, message = "La cantidad debe ser al menos 1")
    @Max(value = 500, message = "La cantidad máxima por vez es 500")
    private Integer cantidad;
}
