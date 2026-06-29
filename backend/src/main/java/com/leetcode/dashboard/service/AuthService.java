package com.leetcode.dashboard.service;

import com.leetcode.dashboard.config.JwtUtil;
import com.leetcode.dashboard.dto.AuthResponse;
import com.leetcode.dashboard.dto.LoginRequest;
import com.leetcode.dashboard.dto.RegisterRequest;
import com.leetcode.dashboard.model.Member;
import com.leetcode.dashboard.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthResponse register(RegisterRequest request) {
        if (memberRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered.");
        }
        if (memberRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already taken.");
        }

        Member member = Member.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .leetcodeUsername(request.getLeetcodeUsername())
                .createdAt(LocalDateTime.now())
                .build();

        memberRepository.save(member);

        String token = jwtUtil.generateToken(member.getUsername());
        return AuthResponse.builder()
                .token(token)
                .username(member.getUsername())
                .leetcodeUsername(member.getLeetcodeUsername())
                .expiresAt(LocalDateTime.now().plusDays(7))
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        Member member = memberRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password."));

        if (!passwordEncoder.matches(request.getPassword(), member.getPasswordHash())) {
            throw new RuntimeException("Invalid email or password.");
        }

        String token = jwtUtil.generateToken(member.getUsername());
        return AuthResponse.builder()
                .token(token)
                .username(member.getUsername())
                .leetcodeUsername(member.getLeetcodeUsername())
                .expiresAt(LocalDateTime.now().plusDays(7))
                .build();
    }
}
