package com.uajms.biblioteca.dto;

import java.util.List;

public record TextoDTO(Integer codt, String titulo, String resumen, String isbn, Integer edicion, String fechapub,
                       Integer coda, String area, Integer code, String editorial,
                       Integer codtipo, String tipo, Integer sw, String docum,
                       Integer estado, List<AutorRefDTO> autores) {}
