package com.uajms.biblioteca.repository;

import com.uajms.biblioteca.model.Datos;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface DatosRepository extends JpaRepository<Datos, Integer> {
    Optional<Datos> findByCodper(Integer codper);
    boolean existsByCi(Integer ci); // <-- Agregar para validar CI duplicado
}