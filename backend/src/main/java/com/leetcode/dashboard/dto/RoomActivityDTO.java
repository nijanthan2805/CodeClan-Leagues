package com.leetcode.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.leetcode.dashboard.model.Submission;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomActivityDTO {
    private String username;
    private Submission submission;
}
