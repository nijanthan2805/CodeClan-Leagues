package com.leetcode.dashboard.model;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Submission {
    private String title;
    private String titleSlug;
    private String timestamp;
}
