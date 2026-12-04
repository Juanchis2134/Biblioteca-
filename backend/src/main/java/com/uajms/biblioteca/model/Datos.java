package com.uajms.biblioteca.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "datos")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class Datos {

    @Id
    @Column(name = "ci")
    private Integer ci;

    @Column(name = "codper", nullable = false)
    private Integer codper;
}