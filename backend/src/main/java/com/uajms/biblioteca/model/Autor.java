package com.uajms.biblioteca.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;

@Entity
@Table(name = "autores")
@Data
public class Autor implements Catalogo {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "coda") private Integer id;
    @NotBlank(message = "El nombre es obligatorio") @Size(max = 60)
    @Column(nullable = false, length = 60) private String nombre;
    @Size(max = 40) @Column(length = 40) private String ap;
    @Size(max = 40) @Column(length = 40) private String am;
    @Pattern(regexp = "[MF]", message = "Género inválido") @Column(length = 1) private String genero;
    @Column(nullable = false) private Integer estado = 1;
}