package com.uajms.biblioteca.dto;

import java.util.List;

public record MiPrestamoDTO(Integer codp, String fecha, String fini, String ffin, Integer tipopres,
                            List<PrestamoDetalleDTO> libros) {}
