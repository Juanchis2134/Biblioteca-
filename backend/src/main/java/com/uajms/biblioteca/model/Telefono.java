package com.uajms.biblioteca.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "telefonos")
@IdClass(TelefonoId.class)
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class Telefono {

    @Id
    @Column(name = "codper")
    private Integer persona;

    @Id
    @Column(name = "numero", length = 20)
    private String numero;
}