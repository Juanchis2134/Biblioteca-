package com.uajms.biblioteca.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;

@Entity
@Table(name = "roles")
@Data
public class Rol implements Catalogo {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "codr") private Integer id;
    @NotBlank(message = "El nombre es obligatorio") @Size(max = 40)
    @Column(nullable = false, length = 40) private String nombre;
    @Column(nullable = false) private Integer estado = 1;
}
