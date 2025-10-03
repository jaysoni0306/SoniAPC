package com.journeo.core.dto;

public record AuthResponse(
        String accessToken,
        UserResponse user
) {
}
