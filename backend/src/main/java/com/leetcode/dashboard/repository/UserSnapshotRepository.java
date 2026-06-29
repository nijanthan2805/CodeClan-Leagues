package com.leetcode.dashboard.repository;

import com.leetcode.dashboard.model.User;
import com.leetcode.dashboard.model.UserSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserSnapshotRepository extends JpaRepository<UserSnapshot, Long> {
    Optional<UserSnapshot> findTopByUserOrderBySnapshotDateDesc(User user);
    List<UserSnapshot> findByUser_UsernameOrderBySnapshotDateAsc(String username);
}
