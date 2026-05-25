package com.clearpath.notification.controller;

import com.clearpath.notification.dto.ApiResponse;
import com.clearpath.notification.entity.Notification;
import com.clearpath.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService service;

    // Internal: called by clearpath-service
    @PostMapping("/internal/create")
    public ResponseEntity<ApiResponse<Notification>> create(@RequestBody Map<String, Object> payload) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(service.create(payload)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // Public: user endpoints (auth via gateway headers)
    @GetMapping
    public ResponseEntity<ApiResponse<List<Notification>>> getAll(
            @RequestHeader("X-User-Id") String userId) {
        return ResponseEntity.ok(ApiResponse.ok(service.getAll(Long.parseLong(userId))));
    }

    @GetMapping("/unread")
    public ResponseEntity<ApiResponse<List<Notification>>> getUnread(
            @RequestHeader("X-User-Id") String userId) {
        return ResponseEntity.ok(ApiResponse.ok(service.getUnread(Long.parseLong(userId))));
    }

    @GetMapping("/unread/count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getUnreadCount(
            @RequestHeader("X-User-Id") String userId) {
        long count = service.getUnreadCount(Long.parseLong(userId));
        return ResponseEntity.ok(ApiResponse.ok(Map.of("count", count)));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse<String>> markRead(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") String userId) {
        service.markRead(id, Long.parseLong(userId));
        return ResponseEntity.ok(ApiResponse.ok("Marked as read", "ok"));
    }

    @PutMapping("/read-all")
    public ResponseEntity<ApiResponse<String>> markAllRead(
            @RequestHeader("X-User-Id") String userId) {
        int count = service.markAllRead(Long.parseLong(userId));
        return ResponseEntity.ok(ApiResponse.ok(count + " notifications marked as read", "ok"));
    }
}
