package com.journeo.core.service;

import com.journeo.core.domain.Role;
import com.journeo.core.domain.User;
import com.journeo.core.dto.AuthRequest;
import com.journeo.core.dto.AuthResponse;
import com.journeo.core.dto.RegisterRequest;
import com.journeo.core.dto.UserResponse;
import com.journeo.core.exception.ConflictException;
import com.journeo.core.repository.UserRepository;
import com.journeo.core.security.JwtService;
import com.journeo.core.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthResponse register(RegisterRequest request, boolean admin) {
        String normalizedEmail = request.email().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("Email already registered");
        }
        User user = User.builder()
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.password()))
                .firstName(request.firstName())
                .lastName(request.lastName())
                .roles(admin ? Set.of(Role.ADMIN, Role.TOURIST) : Set.of(Role.TOURIST))
                .build();
        user.setCreatedAt(Instant.now());
        user.setUpdatedAt(Instant.now());
        User saved = userRepository.save(user);
        String token = jwtService.generateToken(new UserPrincipal(saved));
        return new AuthResponse(token, toUserResponse(saved));
    }

    public AuthResponse login(AuthRequest request) {
        String normalizedEmail = request.email().toLowerCase();
        var authentication = new UsernamePasswordAuthenticationToken(normalizedEmail, request.password());
        authenticationManager.authenticate(authentication);
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ConflictException("Invalid credentials"));
        String token = jwtService.generateToken(new UserPrincipal(user));
        return new AuthResponse(token, toUserResponse(user));
    }

    private UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getRoles(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
