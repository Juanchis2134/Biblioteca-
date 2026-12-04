package com.uajms.biblioteca.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;
import java.util.List;

@Data
public class DevolucionRequestDTO {
    @NotEmpty(message = "Debe marcar al menos un ejemplar devuelto")
    private List<Integer> ejemplares;
}
