package com.uajms.biblioteca.dto;
import java.util.List;
public record MenuDTO(Integer codm, String nombre, List<ProcesoDTO> procesos) {}