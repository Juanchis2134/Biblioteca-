package com.uajms.biblioteca.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "personas")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Persona {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer codper;
    @Column(nullable = false, length = 60) private String nombre;
    @Column(length = 40) private String ap;
    @Column(length = 40) private String am;
    @Column(nullable = false, length = 1) private String genero;
    @Column(nullable = false) private Integer estado;
    @Column(nullable = false, length = 1) private String tipoper;
    @Column(length = 40) private String foto;
}