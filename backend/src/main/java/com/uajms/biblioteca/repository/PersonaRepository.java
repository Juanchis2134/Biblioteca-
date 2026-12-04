package com.uajms.biblioteca.repository;

import com.uajms.biblioteca.model.Persona;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PersonaRepository extends JpaRepository<Persona, Integer> {
    boolean existsByNombreAndAp(String nombre, String ap);
}