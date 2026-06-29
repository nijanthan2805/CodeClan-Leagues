package com.leetcode.dashboard.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class LeetCodeStatsDTO {
    private String username;
    private int easySolved;
    private int mediumSolved;
    private int hardSolved;
    private int totalSolved;
    private int streak;
    private List<SubmissionDTO> recentSubmissions;
}
