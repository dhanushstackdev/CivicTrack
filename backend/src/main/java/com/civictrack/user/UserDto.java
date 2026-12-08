package com.civictrack.user;

import java.time.Instant;

public record UserDto(
        Long id,
        String fullName,
        String email,
        String phone,
        Role role,
        String preferredLanguage,
        boolean active,
        Instant createdAt
) {
    public static UserDto from(User user) {
        return new UserDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole(),
                user.getPreferredLanguage(),
                user.isActive(),
                user.getCreatedAt()
        );
    }
}
