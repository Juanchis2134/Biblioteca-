package com.uajms.biblioteca.repository;

import com.uajms.biblioteca.model.Telefono;
import com.uajms.biblioteca.model.TelefonoId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TelefonoRepository extends JpaRepository<Telefono, TelefonoId> {
    List<Telefono> findByPersona(Integer codper);
    void deleteByPersona(Integer codper);
}