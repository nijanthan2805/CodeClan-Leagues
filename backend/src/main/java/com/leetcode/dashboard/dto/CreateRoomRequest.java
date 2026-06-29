package com.leetcode.dashboard.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class CreateRoomRequest {
    @NotBlank(message = "Room name is required")
    private String name;
}
