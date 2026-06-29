package com.leetcode.dashboard.service;

import com.leetcode.dashboard.dto.AddUserRequest;
import com.leetcode.dashboard.dto.LeetCodeStatsDTO;
import com.leetcode.dashboard.dto.UserHistoryDTO;
import com.leetcode.dashboard.exception.UserNotFoundException;
import com.leetcode.dashboard.model.User;
import com.leetcode.dashboard.model.UserSnapshot;
import com.leetcode.dashboard.repository.UserRepository;
import com.leetcode.dashboard.repository.UserSnapshotRepository;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final LeetCodeGraphQLService leetCodeService;
    private final UserSnapshotRepository userSnapshotRepository;

    @Autowired
    public UserService(UserRepository userRepository,
                       LeetCodeGraphQLService leetCodeService,
                       UserSnapshotRepository userSnapshotRepository) {
        this.userRepository = userRepository;
        this.leetCodeService = leetCodeService;
        this.userSnapshotRepository = userSnapshotRepository;
    }

    public User addUser(AddUserRequest request) {
        String username = request.getUsername();
        if (userRepository.findByUsername(username).isPresent()) {
            throw new RuntimeException("User already exists in the dashboard.");
        }

        LeetCodeStatsDTO stats = leetCodeService.getUserStats(username);
        User saved = saveOrUpdateUser(stats, new User());
        // Take initial snapshot so progress chart has a starting data point
        takeSnapshotForUser(saved);
        return saved;
    }

    public List<User> getLeaderboard() {
        return userRepository.findAllByOrderByScoreDesc();
    }

    @Caching(evict = {
        @CacheEvict(value = "leetcode-stats", key = "#username"),
        @CacheEvict(value = "leetcode-stats", key = "'calendar-' + #username")
    })
    public User refreshUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException("User " + username + " not found."));

        LeetCodeStatsDTO stats = leetCodeService.getUserStats(username);
        return saveOrUpdateUser(stats, user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException("User " + username + " not found."));
    }

    public Map<String, Object> getSubmissionCalendar(String username) {
        return leetCodeService.getSubmissionCalendar(username);
    }

    public void removeUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException("User " + username + " not found."));
        userRepository.delete(user);
    }

    public List<UserHistoryDTO> getUserHistory(String username) {
        List<UserSnapshot> snapshots =
                userSnapshotRepository.findByUser_UsernameOrderBySnapshotDateAsc(username);
        return snapshots.stream()
                .map(s -> UserHistoryDTO.builder()
                        .snapshotDate(s.getSnapshotDate())
                        .score(s.getScore())
                        .easySolved(s.getEasySolved())
                        .mediumSolved(s.getMediumSolved())
                        .hardSolved(s.getHardSolved())
                        .totalSolved(s.getTotalSolved())
                        .build())
                .collect(Collectors.toList());
    }

    private void takeSnapshotForUser(User user) {
        UserSnapshot snapshot = UserSnapshot.builder()
                .user(user)
                .score(user.getScore())
                .easySolved(user.getEasySolved())
                .mediumSolved(user.getMediumSolved())
                .hardSolved(user.getHardSolved())
                .totalSolved(user.getTotalSolved())
                .snapshotDate(LocalDateTime.now())
                .build();
        userSnapshotRepository.save(snapshot);
    }

    private User saveOrUpdateUser(LeetCodeStatsDTO stats, User user) {
        int score = (stats.getEasySolved() * 1) + (stats.getMediumSolved() * 3) + (stats.getHardSolved() * 5);

        user.setUsername(stats.getUsername());
        user.setEasySolved(stats.getEasySolved());
        user.setMediumSolved(stats.getMediumSolved());
        user.setHardSolved(stats.getHardSolved());
        user.setTotalSolved(stats.getTotalSolved());
        user.setStreak(stats.getStreak());
        if (stats.getRecentSubmissions() != null) {
            user.setRecentSubmissions(stats.getRecentSubmissions().stream()
                .map(dto -> new com.leetcode.dashboard.model.Submission(dto.getTitle(), dto.getTitleSlug(), dto.getTimestamp()))
                .collect(Collectors.toList()));
        } else {
            user.setRecentSubmissions(new java.util.ArrayList<>());
        }
        user.setScore(score);
        user.setLastUpdated(LocalDateTime.now());

        return userRepository.save(user);
    }
}
