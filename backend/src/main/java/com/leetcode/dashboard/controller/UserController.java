package com.leetcode.dashboard.controller;

import com.leetcode.dashboard.dto.AddUserRequest;
import com.leetcode.dashboard.dto.UserHistoryDTO;
import com.leetcode.dashboard.model.User;
import com.leetcode.dashboard.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class UserController {

    private final UserService userService;

    @Autowired
    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/users")
    public ResponseEntity<User> addUser(@Valid @RequestBody AddUserRequest request) {
        return ResponseEntity.ok(userService.addUser(request));
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/users/{username}")
    public ResponseEntity<User> getUser(@PathVariable String username) {
        return ResponseEntity.ok(userService.getUserByUsername(username));
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<User>> getLeaderboard() {
        return ResponseEntity.ok(userService.getLeaderboard());
    }

    @PostMapping("/users/refresh/{username}")
    public ResponseEntity<User> refreshUser(@PathVariable String username) {
        return ResponseEntity.ok(userService.refreshUser(username));
    }

    @DeleteMapping("/users/{username}")
    public ResponseEntity<Void> removeUser(@PathVariable String username) {
        userService.removeUser(username);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/users/{username}/history")
    public ResponseEntity<List<UserHistoryDTO>> getUserHistory(@PathVariable String username) {
        return ResponseEntity.ok(userService.getUserHistory(username));
    }

    @GetMapping("/users/{username}/calendar")
    public ResponseEntity<Map<String, Object>> getSubmissionCalendar(@PathVariable String username) {
        return ResponseEntity.ok(userService.getSubmissionCalendar(username));
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleError(RuntimeException ex) {
        return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
    }
}
