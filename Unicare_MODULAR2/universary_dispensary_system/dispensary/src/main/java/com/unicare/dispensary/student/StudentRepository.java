package com.unicare.dispensary.student;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface StudentRepository
        extends JpaRepository<Student, Long> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByStudentNumberIgnoreCase(String studentNumber);

    Optional<Student> findByEmailIgnoreCase(String email);
}