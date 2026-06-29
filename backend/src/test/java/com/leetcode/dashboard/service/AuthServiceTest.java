package com.leetcode.dashboard.service;

import com.leetcode.dashboard.config.JwtUtil;
import com.leetcode.dashboard.dto.AuthResponse;
import com.leetcode.dashboard.dto.LoginRequest;
import com.leetcode.dashboard.dto.RegisterRequest;
import com.leetcode.dashboard.model.Member;
import com.leetcode.dashboard.repository.MemberRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private MemberRepository memberRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtUtil jwtUtil;

    @InjectMocks private AuthService authService;

    @Test
    void register_hashesPasswordBeforeSaving() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("alice");
        request.setEmail("alice@example.com");
        request.setPassword("password123");

        when(memberRepository.existsByEmail(anyString())).thenReturn(false);
        when(memberRepository.existsByUsername(anyString())).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("$2a$HASHED");
        when(jwtUtil.generateToken("alice")).thenReturn("fake-jwt-token");

        authService.register(request);

        // Verify BCrypt hash was used, not plain text
        verify(passwordEncoder).encode("password123");
        verify(memberRepository).save(argThat(m ->
                m.getPasswordHash().equals("$2a$HASHED") &&
                !"password123".equals(m.getPasswordHash())
        ));
    }

    @Test
    void register_throwsWhenEmailAlreadyExists() {
        RegisterRequest request = new RegisterRequest();
        request.setEmail("dup@example.com");
        request.setUsername("user1");
        request.setPassword("pass");

        when(memberRepository.existsByEmail("dup@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("already registered");
    }

    @Test
    void login_returnsJwtForValidCredentials() {
        Member member = Member.builder()
                .id(UUID.randomUUID())
                .username("alice")
                .email("alice@example.com")
                .passwordHash("$2a$HASHED")
                .createdAt(LocalDateTime.now())
                .build();

        LoginRequest request = new LoginRequest();
        request.setEmail("alice@example.com");
        request.setPassword("password123");

        when(memberRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(member));
        when(passwordEncoder.matches("password123", "$2a$HASHED")).thenReturn(true);
        when(jwtUtil.generateToken("alice")).thenReturn("jwt-token-here");

        AuthResponse response = authService.login(request);

        assertThat(response.getToken()).isEqualTo("jwt-token-here");
        assertThat(response.getUsername()).isEqualTo("alice");
    }

    @Test
    void login_throwsForInvalidCredentials() {
        LoginRequest request = new LoginRequest();
        request.setEmail("nobody@example.com");
        request.setPassword("wrong");

        when(memberRepository.findByEmail("nobody@example.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Invalid");
    }
}
