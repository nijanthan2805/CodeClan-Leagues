package com.leetcode.dashboard.service;

import com.leetcode.dashboard.dto.CreateRoomRequest;
import com.leetcode.dashboard.dto.RoomActivityDTO;
import com.leetcode.dashboard.dto.RoomDTO;
import com.leetcode.dashboard.model.Room;
import com.leetcode.dashboard.model.Submission;
import com.leetcode.dashboard.model.User;
import com.leetcode.dashboard.repository.RoomRepository;
import com.leetcode.dashboard.repository.UserRepository;
import com.leetcode.dashboard.repository.MemberRepository;
import com.leetcode.dashboard.repository.UserSnapshotRepository;
import com.leetcode.dashboard.model.Member;
import com.leetcode.dashboard.model.UserSnapshot;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoomService {
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final MemberRepository memberRepository;
    private final UserSnapshotRepository userSnapshotRepository;

    @Transactional
    public RoomDTO createRoom(CreateRoomRequest request, String ownerUsername) {
        String inviteCode = generateInviteCode();

        Room room = Room.builder()
                .name(request.getName())
                .ownerUsername(ownerUsername)
                .inviteCode(inviteCode)
                .createdAt(LocalDateTime.now())
                .members(new HashSet<>())
                .build();

        Room savedRoom = roomRepository.save(room);
        return mapToDTO(savedRoom);
    }


    @Transactional
    public RoomDTO joinRoom(String inviteCode, String username) {
        Room room = roomRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new RuntimeException("Room not found with invite code: " + inviteCode));
        
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        room.getMembers().add(user);
        user.getRooms().add(room);
        roomRepository.save(room);
        userRepository.save(user); // Also save the user side to be safe
        
        return mapToDTO(room);
    }

    @Transactional(readOnly = true)
    public RoomDTO getRoomByCode(String inviteCode) {
        Room room = roomRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new RuntimeException("Room not found with invite code: " + inviteCode));
        return mapToDTO(room);
    }

    @Transactional(readOnly = true)
    public List<User> getRoomMembers(String inviteCode) {
        Room room = roomRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new RuntimeException("Room not found with invite code: " + inviteCode));
        return new ArrayList<>(room.getMembers());
    }

    @Transactional(readOnly = true)
    public List<RoomActivityDTO> getRoomActivity(String inviteCode) {
        Room room = roomRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new RuntimeException("Room not found with invite code: " + inviteCode));
        
        List<RoomActivityDTO> activities = new ArrayList<>();
        
        for (User user : room.getMembers()) {
            if (user.getRecentSubmissions() != null) {
                for (Submission submission : user.getRecentSubmissions()) {
                    activities.add(RoomActivityDTO.builder()
                            .username(user.getUsername())
                            .submission(submission)
                            .build());
                }
            }
        }
        
        // Sort by timestamp descending
        activities.sort((a, b) -> {
            try {
                long timeA = Long.parseLong(a.getSubmission().getTimestamp());
                long timeB = Long.parseLong(b.getSubmission().getTimestamp());
                return Long.compare(timeB, timeA);
            } catch (NumberFormatException e) {
                return 0;
            }
        });
        
        return activities;
    }

    @Transactional
    public void removeMember(String inviteCode, String targetUsername, String requesterUsername) {
        Room room = roomRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new RuntimeException("Room not found with invite code: " + inviteCode));

        boolean isOwner = room.getOwnerUsername().equalsIgnoreCase(requesterUsername);

        Member requesterMember = memberRepository.findByUsername(requesterUsername)
                .orElseThrow(() -> new RuntimeException("Requester member profile not found: " + requesterUsername));
        
        boolean isSelf = (requesterMember.getLeetcodeUsername() != null && 
                          requesterMember.getLeetcodeUsername().equalsIgnoreCase(targetUsername))
                         || requesterMember.getUsername().equalsIgnoreCase(targetUsername);

        if (!isOwner && !isSelf) {
            throw new RuntimeException("Unauthorized: You must be the league owner or the member themselves to remove them.");
        }

        User user = userRepository.findByUsername(targetUsername)
                .orElseThrow(() -> new RuntimeException("User not found: " + targetUsername));

        room.getMembers().remove(user);
        user.getRooms().remove(room);
        
        roomRepository.save(room);
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getRoomHistory(String inviteCode) {
        Room room = roomRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new RuntimeException("Room not found with invite code: " + inviteCode));

        Set<User> members = room.getMembers();
        Map<String, Map<String, Object>> pivotedHistory = new TreeMap<>();

        for (User user : members) {
            List<UserSnapshot> snapshots = userSnapshotRepository.findByUser_UsernameOrderBySnapshotDateAsc(user.getUsername());
            for (UserSnapshot snapshot : snapshots) {
                String dateKey = snapshot.getSnapshotDate().toLocalDate().toString();
                pivotedHistory.putIfAbsent(dateKey, new HashMap<>());
                pivotedHistory.get(dateKey).put(user.getUsername(), snapshot.getScore());
            }
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<String, Map<String, Object>> entry : pivotedHistory.entrySet()) {
            Map<String, Object> point = new HashMap<>();
            point.put("date", entry.getKey());
            point.putAll(entry.getValue());
            result.add(point);
        }

        return result;
    }

    private String generateInviteCode() {
        String characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder code = new StringBuilder();
        Random random = new Random();
        for (int i = 0; i < 6; i++) {
            code.append(characters.charAt(random.nextInt(characters.length())));
        }
        // In a real system, you'd check if it exists in the DB before returning
        return code.toString();
    }

    private RoomDTO mapToDTO(Room room) {
        return RoomDTO.builder()
                .id(room.getId())
                .name(room.getName())
                .inviteCode(room.getInviteCode())
                .createdAt(room.getCreatedAt())
                .memberCount(room.getMembers() != null ? room.getMembers().size() : 0)
                .build();
    }
}
