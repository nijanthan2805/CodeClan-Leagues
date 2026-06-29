package com.leetcode.dashboard.service;

import com.leetcode.dashboard.dto.LeetCodeStatsDTO;
import com.leetcode.dashboard.dto.SubmissionDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class LeetCodeGraphQLService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private static final String LEETCODE_API_URL = "https://leetcode.com/graphql";

    @Autowired
    public LeetCodeGraphQLService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
        this.objectMapper = new ObjectMapper();
    }

    @Cacheable(value = "leetcode-stats", key = "#username")
    public LeetCodeStatsDTO getUserStats(String username) {
        try {
            // First Query: Get total and difficulty breakdown
            String profileQuery = "{\"query\":\"query getUserProfile($username: String!) { matchedUser(username: $username) { submitStats: submitStatsGlobal { acSubmissionNum { difficulty count } } } }\",\"variables\":{\"username\":\"" + username + "\"}}";
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("User-Agent", "Mozilla/5.0"); // LeetCode might block default RestTemplate UA

            HttpEntity<String> profileRequest = new HttpEntity<>(profileQuery, headers);
            ResponseEntity<String> profileResponse = restTemplate.postForEntity(LEETCODE_API_URL, profileRequest, String.class);
            
            JsonNode root = objectMapper.readTree(profileResponse.getBody());
            JsonNode matchedUser = root.path("data").path("matchedUser");
            
            if (matchedUser.isMissingNode() || matchedUser.isNull()) {
                throw new RuntimeException("User not found on LeetCode: " + username);
            }

            JsonNode submissions = matchedUser.path("submitStats").path("acSubmissionNum");
            
            int easy = 0, medium = 0, hard = 0, total = 0;
            if (submissions.isArray()) {
                for (JsonNode sub : submissions) {
                    String diff = sub.path("difficulty").asText();
                    int count = sub.path("count").asInt();
                    if ("Easy".equals(diff)) easy = count;
                    else if ("Medium".equals(diff)) medium = count;
                    else if ("Hard".equals(diff)) hard = count;
                    else if ("All".equals(diff)) total = count;
                }
            }

            // Second Query: Get streak (userCalendar)
            String calendarQuery = "{\"query\":\"query userProfileCalendar($username: String!) { matchedUser(username: $username) { userCalendar { streak } } }\",\"variables\":{\"username\":\"" + username + "\"}}";
            HttpEntity<String> calendarRequest = new HttpEntity<>(calendarQuery, headers);
            ResponseEntity<String> calendarResponse = restTemplate.postForEntity(LEETCODE_API_URL, calendarRequest, String.class);
            
            JsonNode calendarRoot = objectMapper.readTree(calendarResponse.getBody());
            int streak = calendarRoot.path("data").path("matchedUser").path("userCalendar").path("streak").asInt(0);

            // Third Query: Get recent AC submissions
            String recentSubmissionsQuery = "{\"query\":\"query recentAcSubmissions($username: String!, $limit: Int!) { recentAcSubmissionList(username: $username, limit: $limit) { title titleSlug timestamp } }\",\"variables\":{\"username\":\"" + username + "\",\"limit\":20}}";
            HttpEntity<String> recentRequest = new HttpEntity<>(recentSubmissionsQuery, headers);
            ResponseEntity<String> recentResponse = restTemplate.postForEntity(LEETCODE_API_URL, recentRequest, String.class);
            
            JsonNode recentRoot = objectMapper.readTree(recentResponse.getBody());
            JsonNode recentList = recentRoot.path("data").path("recentAcSubmissionList");
            
            List<SubmissionDTO> recentSubmissions = new ArrayList<>();
            if (recentList.isArray()) {
                for (JsonNode sub : recentList) {
                    recentSubmissions.add(new SubmissionDTO(sub.path("title").asText(), sub.path("titleSlug").asText(), sub.path("timestamp").asText()));
                }
            }

            return LeetCodeStatsDTO.builder()
                    .username(username)
                    .easySolved(easy)
                    .mediumSolved(medium)
                    .hardSolved(hard)
                    .totalSolved(total)
                    .streak(streak)
                    .recentSubmissions(recentSubmissions)
                    .build();

        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch LeetCode stats for " + username + ": " + e.getMessage());
        }
    }

    /**
     * NEW method — fetches submission calendar heatmap data.
     * This is a separate method and does NOT modify any of the three existing query strings above.
     */

    @Cacheable(value = "leetcode-stats", key = "'calendar-' + #username")
    public Map<String, Object> getSubmissionCalendar(String username) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("User-Agent", "Mozilla/5.0");

            String calendarQuery = "{\"query\":\"query userCalendarFull($username: String!) { matchedUser(username: $username) { userCalendar { submissionCalendar totalActiveDays streak } } }\",\"variables\":{\"username\":\"" + username + "\"}}";
            HttpEntity<String> request = new HttpEntity<>(calendarQuery, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(LEETCODE_API_URL, request, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
            JsonNode cal = root.path("data").path("matchedUser").path("userCalendar");

            Map<String, Object> result = new HashMap<>();
            result.put("submissionCalendar", cal.path("submissionCalendar").asText("{}"));
            result.put("totalActiveDays", cal.path("totalActiveDays").asInt(0));
            result.put("streak", cal.path("streak").asInt(0));
            return result;
        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch calendar for " + username + ": " + e.getMessage());
        }
    }
}
