package com.leetcode.dashboard.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    private int easySolved;
    private int mediumSolved;
    private int hardSolved;
    private int totalSolved;
    
    private int score;
    private int streak;

    @ElementCollection
    private List<Submission> recentSubmissions;

    private LocalDateTime lastUpdated;

    @ManyToMany(mappedBy = "members", fetch = FetchType.LAZY)
    @com.fasterxml.jackson.annotation.JsonIgnore
    @EqualsAndHashCode.Exclude
    @ToString.Exclude
    private java.util.Set<Room> rooms = new java.util.HashSet<>();
}
