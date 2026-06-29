package com.leetcode.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserHistoryDTO {
    private LocalDateTime snapshotDate;
    private int score;
    private int easySolved;
    private int mediumSolved;
    private int hardSolved;
    private int totalSolved;
}
