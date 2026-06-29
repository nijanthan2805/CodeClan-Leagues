package com.leetcode.dashboard.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.leetcode.dashboard.dto.LeetCodeStatsDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.*;
import org.springframework.web.client.RestTemplate;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LeetCodeGraphQLServiceTest {

    @Mock private RestTemplate restTemplate;

    private LeetCodeGraphQLService service;

    // Real LeetCode GraphQL response shape for profile stats
    private static final String PROFILE_RESPONSE = """
            {
              "data": {
                "matchedUser": {
                  "submitStats": {
                    "acSubmissionNum": [
                      {"difficulty": "All", "count": 17},
                      {"difficulty": "Easy", "count": 10},
                      {"difficulty": "Medium", "count": 5},
                      {"difficulty": "Hard", "count": 2}
                    ]
                  }
                }
              }
            }
            """;

    private static final String CALENDAR_RESPONSE = """
            {
              "data": {
                "matchedUser": {
                  "userCalendar": {
                    "streak": 7
                  }
                }
              }
            }
            """;

    private static final String SUBMISSIONS_RESPONSE = """
            {
              "data": {
                "recentAcSubmissionList": [
                  {"title": "Two Sum", "titleSlug": "two-sum", "timestamp": "1700000000"}
                ]
              }
            }
            """;

    private static final String NULL_USER_RESPONSE = """
            {
              "data": {
                "matchedUser": null
              }
            }
            """;

    @BeforeEach
    void setUp() {
        service = new LeetCodeGraphQLService(restTemplate);
    }

    @Test
    void fetchUserStats_parsesResponseCorrectly() {
        ResponseEntity<String> profileResp = ResponseEntity.ok(PROFILE_RESPONSE);
        ResponseEntity<String> calendarResp = ResponseEntity.ok(CALENDAR_RESPONSE);
        ResponseEntity<String> submissionsResp = ResponseEntity.ok(SUBMISSIONS_RESPONSE);

        when(restTemplate.postForEntity(anyString(), any(), eq(String.class)))
                .thenReturn(profileResp)
                .thenReturn(calendarResp)
                .thenReturn(submissionsResp);

        LeetCodeStatsDTO result = service.getUserStats("testuser");

        assertThat(result.getEasySolved()).isEqualTo(10);
        assertThat(result.getMediumSolved()).isEqualTo(5);
        assertThat(result.getHardSolved()).isEqualTo(2);
        assertThat(result.getTotalSolved()).isEqualTo(17);
        assertThat(result.getStreak()).isEqualTo(7);
        assertThat(result.getRecentSubmissions()).hasSize(1);
        assertThat(result.getRecentSubmissions().get(0).getTitle()).isEqualTo("Two Sum");
    }

    @Test
    void fetchUserStats_throwsForUnknownUser() {
        ResponseEntity<String> nullUserResp = ResponseEntity.ok(NULL_USER_RESPONSE);

        when(restTemplate.postForEntity(anyString(), any(), eq(String.class)))
                .thenReturn(nullUserResp);

        assertThatThrownBy(() -> service.getUserStats("nonexistent"))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("User not found on LeetCode");
    }
}
