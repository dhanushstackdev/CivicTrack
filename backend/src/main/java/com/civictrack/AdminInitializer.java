
package com.civictrack;

import com.civictrack.user.Role;
import com.civictrack.user.User;
import com.civictrack.user.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminInitializer(UserRepository userRepository,
                            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.findByRoleOrderByCreatedAtDesc(Role.ADMIN).isEmpty()) {
            System.out.println("Admin account already exists.");
            return;
        }

        String email = System.getenv("CIVICTRACK_ADMIN_EMAIL");
        String password = System.getenv("CIVICTRACK_ADMIN_PASSWORD");
        String phone = System.getenv("CIVICTRACK_ADMIN_PHONE");

        if (email == null || password == null || phone == null
                || email.isBlank() || password.length() < 8
                || !phone.matches("[0-9]{10}")) {
            System.out.println("Admin not created. Set the required environment variables.");
            return;
        }

        if (userRepository.existsByEmailIgnoreCase(email)
                || userRepository.existsByPhone(phone)) {
            throw new IllegalStateException("Admin email or phone already exists.");
        }

        User admin = new User();
        admin.setFullName("CivicTrack Administrator");
        admin.setEmail(email.trim().toLowerCase());
        admin.setPhone(phone);
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole(Role.ADMIN);
        admin.setPreferredLanguage("en");
        admin.setActive(true);

        userRepository.save(admin);

        System.out.println("First Admin account created successfully.");
    }
}
