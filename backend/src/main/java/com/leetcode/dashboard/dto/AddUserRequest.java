package com.leetcode.dashboard.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AddUserRequest {
    @NotBlank(message = "Username is required")
    private String username;
}
