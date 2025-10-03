package com.journeo.core.dto;

import com.journeo.core.domain.Role;

import java.time.Instant;
import java.util.Set;

public record UserResponse(
        String id,
        String email,
        String firstName,
        String lastName,
        Set<Role> roles,
        Instant createdAt,
        Instant updatedAt
) {
}
