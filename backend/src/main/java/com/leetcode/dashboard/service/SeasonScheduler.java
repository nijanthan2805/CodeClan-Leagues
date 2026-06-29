package com.leetcode.dashboard.service;

import com.leetcode.dashboard.model.User;
import com.leetcode.dashboard.model.UserSnapshot;
import com.leetcode.dashboard.repository.UserRepository;
import com.leetcode.dashboard.repository.UserSnapshotRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SeasonScheduler {

    private final UserRepository userRepository;
    private final UserSnapshotRepository userSnapshotRepository;

    // Runs every Sunday at midnight (00:00)
    // Format: second, minute, hour, day of month, month, day(s) of week
    @Scheduled(cron = "0 0 0 * * SUN")
    @Transactional
    public void captureWeeklySnapshots() {
        log.info("Starting weekly user snapshots...");
        List<User> users = userRepository.findAll();
        
        for (User user : users) {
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
        
        log.info("Completed weekly user snapshots for {} users.", users.size());
    }
}
