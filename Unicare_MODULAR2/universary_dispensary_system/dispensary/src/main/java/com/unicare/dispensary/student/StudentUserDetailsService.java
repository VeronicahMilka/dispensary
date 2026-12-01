package com.unicare.dispensary.student;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import com.unicare.dispensary.staff.StaffRepository;

@Service
public class StudentUserDetailsService implements UserDetailsService {

    private final StudentRepository studentRepository;
    private final StaffRepository staffRepository;

    public StudentUserDetailsService(
            StudentRepository studentRepository,
            StaffRepository staffRepository
    ) {
        this.studentRepository = studentRepository;
        this.staffRepository = staffRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) {

        var student = studentRepository.findByEmailIgnoreCase(email);
        if (student.isPresent()) {
            return User.withUsername(student.get().getEmail())
                    .password(student.get().getPasswordHash())
                    .roles("STUDENT")
                    .build();
        }

        var staff = staffRepository.findByEmailIgnoreCase(email);
        return staff.map(account -> User.withUsername(account.getEmail())
                .password(account.getPasswordHash())
                .roles("STAFF")
                .build())
                .orElseThrow(() -> new UsernameNotFoundException("Invalid email or password."));
    }
}
