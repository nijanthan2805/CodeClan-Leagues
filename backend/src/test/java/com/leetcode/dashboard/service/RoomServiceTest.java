package com.leetcode.dashboard.service;

import com.leetcode.dashboard.model.Member;
import com.leetcode.dashboard.model.Room;
import com.leetcode.dashboard.model.User;
import com.leetcode.dashboard.model.UserSnapshot;
import com.leetcode.dashboard.repository.MemberRepository;
import com.leetcode.dashboard.repository.RoomRepository;
import com.leetcode.dashboard.repository.UserRepository;
import com.leetcode.dashboard.repository.UserSnapshotRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RoomServiceTest {

    @Mock private RoomRepository roomRepository;
    @Mock private UserRepository userRepository;
    @Mock private MemberRepository memberRepository;
    @Mock private UserSnapshotRepository userSnapshotRepository;

    @InjectMocks private RoomService roomService;

    @Test
    void removeMember_byOwner_removesSuccessfully() {
        Room room = Room.builder()
                .inviteCode("ROOM12")
                .ownerUsername("ownerUser")
                .members(new HashSet<>())
                .build();
        User targetUser = User.builder().username("targetLc").rooms(new HashSet<>()).build();
        room.getMembers().add(targetUser);
        targetUser.getRooms().add(room);

        Member ownerMember = Member.builder().username("ownerUser").build();

        when(roomRepository.findByInviteCode("ROOM12")).thenReturn(Optional.of(room));
        when(memberRepository.findByUsername("ownerUser")).thenReturn(Optional.of(ownerMember));
        when(userRepository.findByUsername("targetLc")).thenReturn(Optional.of(targetUser));

        roomService.removeMember("ROOM12", "targetLc", "ownerUser");

        assertThat(room.getMembers()).doesNotContain(targetUser);
        assertThat(targetUser.getRooms()).doesNotContain(room);
        verify(roomRepository).save(room);
        verify(userRepository).save(targetUser);
    }

    @Test
    void removeMember_bySelf_removesSuccessfully() {
        Room room = Room.builder()
                .inviteCode("ROOM12")
                .ownerUsername("ownerUser")
                .members(new HashSet<>())
                .build();
        User targetUser = User.builder().username("targetLc").rooms(new HashSet<>()).build();
        room.getMembers().add(targetUser);
        targetUser.getRooms().add(room);

        Member targetMember = Member.builder()
                .username("targetMember")
                .leetcodeUsername("targetLc")
                .build();

        when(roomRepository.findByInviteCode("ROOM12")).thenReturn(Optional.of(room));
        when(memberRepository.findByUsername("targetMember")).thenReturn(Optional.of(targetMember));
        when(userRepository.findByUsername("targetLc")).thenReturn(Optional.of(targetUser));

        roomService.removeMember("ROOM12", "targetLc", "targetMember");

        assertThat(room.getMembers()).doesNotContain(targetUser);
        verify(roomRepository).save(room);
    }

    @Test
    void removeMember_unauthorized_throwsException() {
        Room room = Room.builder()
                .inviteCode("ROOM12")
                .ownerUsername("ownerUser")
                .members(new HashSet<>())
                .build();
        User targetUser = User.builder().username("targetLc").rooms(new HashSet<>()).build();
        room.getMembers().add(targetUser);

        Member unauthorizedMember = Member.builder()
                .username("randomUser")
                .leetcodeUsername("randomLc")
                .build();

        when(roomRepository.findByInviteCode("ROOM12")).thenReturn(Optional.of(room));
        when(memberRepository.findByUsername("randomUser")).thenReturn(Optional.of(unauthorizedMember));

        assertThatThrownBy(() -> roomService.removeMember("ROOM12", "targetLc", "randomUser"))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Unauthorized");

        verify(roomRepository, never()).save(any());
        verify(userRepository, never()).save(any());
    }

    @Test
    void getRoomHistory_pivotsSnapshotsCorrectly() {
        Room room = Room.builder().inviteCode("ROOM12").members(new HashSet<>()).build();
        User user1 = User.builder().username("user1").build();
        User user2 = User.builder().username("user2").build();
        room.getMembers().add(user1);
        room.getMembers().add(user2);

        LocalDateTime now = LocalDateTime.of(2026, 5, 29, 12, 0);
        LocalDateTime lastWeek = now.minusWeeks(1);

        UserSnapshot u1s1 = UserSnapshot.builder().user(user1).score(100).snapshotDate(lastWeek).build();
        UserSnapshot u1s2 = UserSnapshot.builder().user(user1).score(120).snapshotDate(now).build();
        UserSnapshot u2s1 = UserSnapshot.builder().user(user2).score(80).snapshotDate(lastWeek).build();
        UserSnapshot u2s2 = UserSnapshot.builder().user(user2).score(95).snapshotDate(now).build();

        when(roomRepository.findByInviteCode("ROOM12")).thenReturn(Optional.of(room));
        when(userSnapshotRepository.findByUser_UsernameOrderBySnapshotDateAsc("user1"))
                .thenReturn(Arrays.asList(u1s1, u1s2));
        when(userSnapshotRepository.findByUser_UsernameOrderBySnapshotDateAsc("user2"))
                .thenReturn(Arrays.asList(u2s1, u2s2));

        List<Map<String, Object>> history = roomService.getRoomHistory("ROOM12");

        assertThat(history).hasSize(2);
        
        Map<String, Object> point1 = history.get(0);
        assertThat(point1.get("date")).isEqualTo("2026-05-22");
        assertThat(point1.get("user1")).isEqualTo(100);
        assertThat(point1.get("user2")).isEqualTo(80);

        Map<String, Object> point2 = history.get(1);
        assertThat(point2.get("date")).isEqualTo("2026-05-29");
        assertThat(point2.get("user1")).isEqualTo(120);
        assertThat(point2.get("user2")).isEqualTo(95);
    }
}
