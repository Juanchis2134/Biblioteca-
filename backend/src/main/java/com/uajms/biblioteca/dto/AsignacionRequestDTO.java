package com.uajms.biblioteca.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AsignacionRequestDTO {
    @NotNull private Boolean asignado;
}
