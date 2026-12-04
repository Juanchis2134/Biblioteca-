package com.uajms.biblioteca.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class TextoRequestDTO {
    @NotBlank(message = "El título es obligatorio") @Size(max = 150) private String titulo;
    @Size(max = 1000) private String resumen;
    @Size(max = 20) private String isbn;
    private Integer edicion;
    private String fechapub;                       // yyyy-MM-dd
    @NotNull(message = "Seleccione un área") private Integer coda;
    @NotNull(message = "Seleccione una editorial") private Integer code;
    @NotNull(message = "Seleccione un tipo") private Integer codtipo;
    private List<Integer> autores;
}
