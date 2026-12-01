package com.unicare.dispensary.student;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;
import com.unicare.dispensary.staff.StaffRepository;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final StaffRepository staffRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentService(
        StudentRepository studentRepository,
        StaffRepository staffRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.studentRepository = studentRepository;
        this.staffRepository = staffRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public void register(StudentRegistrationRequest request) {

        if (!request.password().equals(request.confirmPassword())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Passwords do not match."
            );
        }

        String email = request.email().trim().toLowerCase(Locale.ROOT);
        String studentNumber = request.studentNumber()
                .trim().toUpperCase(Locale.ROOT);

        if (studentRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "This email is already registered."
            );
        }

        if (staffRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "This email is already assigned to a staff account."
            );
        }

        if (studentRepository.existsByStudentNumberIgnoreCase(studentNumber)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "This student number is already registered."
            );
        }

        Student student = new Student(
            request.fullName().trim(),
            studentNumber,
            email,
            request.phone().trim(),
            request.course().trim(),
            request.yearOfStudy(),
            passwordEncoder.encode(request.password())
        );

        studentRepository.save(student);
    }
}
