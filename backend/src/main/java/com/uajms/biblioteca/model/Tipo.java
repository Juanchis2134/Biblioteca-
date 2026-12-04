package com.uajms.biblioteca.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;

@Entity
@Table(name = "tipos")
@Data
public class Tipo implements Catalogo {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "codtipo") private Integer id;
    @NotBlank(message = "El nombre es obligatorio") @Size(max = 40)
    @Column(nullable = false, length = 40) private String nombre;
    @Column(nullable = false) private Integer estado = 1;
    @Column(nullable = false) private Integer sw = 0;   // 1 = requiere documento digital
}