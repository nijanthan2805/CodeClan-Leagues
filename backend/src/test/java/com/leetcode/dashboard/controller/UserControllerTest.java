package com.leetcode.dashboard.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.leetcode.dashboard.config.JwtAuthFilter;
import com.leetcode.dashboard.config.JwtUtil;
import com.leetcode.dashboard.config.SecurityConfig;
import com.leetcode.dashboard.dto.AddUserRequest;
import com.leetcode.dashboard.model.User;
import com.leetcode.dashboard.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(UserController.class)
@Import({SecurityConfig.class, JwtAuthFilter.class, JwtUtil.class})
@TestPropertySource(properties = {
    "jwt.secret=test-secret-key-for-testing-purposes-must-be-32-chars",
    "frontend.url=http://localhost:5173"
})
class UserControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @MockBean private UserService userService;

    // ---------------------------------------------------------
    // Public endpoints — no token required
    // ---------------------------------------------------------

    @Test
    void getLeaderboard_returns200WithoutAuth() throws Exception {
        when(userService.getLeaderboard()).thenReturn(List.of());

        mockMvc.perform(get("/api/leaderboard"))
                .andExpect(status().isOk());
    }

    @Test
    void getAllUsers_returns200WithoutAuth() throws Exception {
        when(userService.getAllUsers()).thenReturn(List.of());

        mockMvc.perform(get("/api/users"))
                .andExpect(status().isOk());
    }

    // ---------------------------------------------------------
    // Protected endpoints — JWT required
    // ---------------------------------------------------------

    @Test
    void addUser_returns401WithoutAuth() throws Exception {
        AddUserRequest request = new AddUserRequest();
        request.setUsername("testuser");

        mockMvc.perform(post("/api/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(username = "testmember")
    void addUser_returns200WithValidAuth() throws Exception {
        AddUserRequest request = new AddUserRequest();
        request.setUsername("leetcoder");

        User user = new User();
        user.setUsername("leetcoder");
        user.setScore(100);

        when(userService.addUser(any(AddUserRequest.class))).thenReturn(user);

        mockMvc.perform(post("/api/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("leetcoder"));
    }
}
