package com.leetcode.dashboard.controller;

import com.leetcode.dashboard.dto.CreateRoomRequest;
import com.leetcode.dashboard.dto.RoomActivityDTO;
import com.leetcode.dashboard.dto.RoomDTO;
import com.leetcode.dashboard.model.User;
import com.leetcode.dashboard.service.RoomService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;

    @PostMapping
    public ResponseEntity<RoomDTO> createRoom(@Valid @RequestBody CreateRoomRequest request) {
        // Pull authenticated username from the JWT via SecurityContext
        String ownerUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(roomService.createRoom(request, ownerUsername));
    }

    @PostMapping("/{inviteCode}/join")
    public ResponseEntity<RoomDTO> joinRoom(
            @PathVariable String inviteCode,
            @RequestParam String username) {
        return ResponseEntity.ok(roomService.joinRoom(inviteCode, username));
    }

    @GetMapping("/{inviteCode}")
    public ResponseEntity<RoomDTO> getRoom(@PathVariable String inviteCode) {
        return ResponseEntity.ok(roomService.getRoomByCode(inviteCode));
    }

    @GetMapping("/{inviteCode}/members")
    public ResponseEntity<List<User>> getRoomMembers(@PathVariable String inviteCode) {
        return ResponseEntity.ok(roomService.getRoomMembers(inviteCode));
    }

    @GetMapping("/{inviteCode}/activity")
    public ResponseEntity<List<RoomActivityDTO>> getRoomActivity(@PathVariable String inviteCode) {
        return ResponseEntity.ok(roomService.getRoomActivity(inviteCode));
    }

    @DeleteMapping("/{inviteCode}/members/{username}")
    public ResponseEntity<Void> removeMember(
            @PathVariable String inviteCode,
            @PathVariable String username) {
        String requesterUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        roomService.removeMember(inviteCode, username, requesterUsername);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{inviteCode}/history")
    public ResponseEntity<List<Map<String, Object>>> getRoomHistory(@PathVariable String inviteCode) {
        return ResponseEntity.ok(roomService.getRoomHistory(inviteCode));
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleError(RuntimeException ex) {
        return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
    }
}
