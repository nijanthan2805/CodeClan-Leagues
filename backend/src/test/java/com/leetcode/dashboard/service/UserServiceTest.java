package com.leetcode.dashboard.service;

import com.leetcode.dashboard.dto.AddUserRequest;
import com.leetcode.dashboard.dto.LeetCodeStatsDTO;
import com.leetcode.dashboard.dto.SubmissionDTO;
import com.leetcode.dashboard.exception.UserNotFoundException;
import com.leetcode.dashboard.model.User;
import com.leetcode.dashboard.repository.UserRepository;
import com.leetcode.dashboard.repository.UserSnapshotRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Collections;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private LeetCodeGraphQLService leetCodeService;
    @Mock private UserSnapshotRepository userSnapshotRepository;

    @InjectMocks private UserService userService;

    private LeetCodeStatsDTO sampleStats;

    @BeforeEach
    void setup() {
        // 10 easy × 1 = 10, 5 medium × 3 = 15, 2 hard × 5 = 10 → total score = 35
        sampleStats = LeetCodeStatsDTO.builder()
                .username("testuser")
                .easySolved(10)
                .mediumSolved(5)
                .hardSolved(2)
                .totalSolved(17)
                .streak(3)
                .recentSubmissions(Collections.emptyList())
                .build();
    }

    @Test
    void addUser_savesUserWithCorrectScore() {
        AddUserRequest request = new AddUserRequest();
        request.setUsername("testuser");

        when(userRepository.findByUsername("testuser")).thenReturn(Optional.empty());
        when(leetCodeService.getUserStats("testuser")).thenReturn(sampleStats);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        User result = userService.addUser(request);

        assertThat(result.getScore()).isEqualTo(35); // (10×1) + (5×3) + (2×5)
        assertThat(result.getEasySolved()).isEqualTo(10);
        assertThat(result.getMediumSolved()).isEqualTo(5);
        assertThat(result.getHardSolved()).isEqualTo(2);
        verify(userRepository).save(any(User.class));
        verify(userSnapshotRepository).save(any());
    }

    @Test
    void addUser_throwsWhenUserAlreadyExists() {
        AddUserRequest request = new AddUserRequest();
        request.setUsername("existing");

        when(userRepository.findByUsername("existing")).thenReturn(Optional.of(new User()));

        assertThatThrownBy(() -> userService.addUser(request))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("already exists");

        verify(leetCodeService, never()).getUserStats(any());
    }

    @Test
    void refreshUser_throwsWhenUserNotFound() {
        when(userRepository.findByUsername("ghost")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.refreshUser("ghost"))
                .isInstanceOf(UserNotFoundException.class);
    }

    @Test
    void getLeaderboard_delegatesToRepository() {
        userService.getLeaderboard();
        verify(userRepository).findAllByOrderByScoreDesc();
    }

    @Test
    void removeUser_deletesWhenFound() {
        User user = new User();
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(user));

        userService.removeUser("testuser");

        verify(userRepository).delete(user);
    }
}
