package com.uajms.biblioteca.dto;

import java.util.List;

public record DevolPrestamoDTO(Integer codp, String fecha, String fini, String ffin, Integer tipopres, Integer estado,
                               String estudiante, Integer pendientes, List<Integer> inventarios) {}
