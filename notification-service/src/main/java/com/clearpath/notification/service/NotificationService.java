package com.clearpath.notification.service;

import com.clearpath.notification.entity.Notification;
import com.clearpath.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository repo;

    @Transactional
    public Notification create(Map<String, Object> payload) {
        Object userIdObj = payload.get("userId");
        Long userId = userIdObj instanceof Integer i ? i.longValue()
                    : userIdObj instanceof Long l ? l
                    : Long.parseLong(userIdObj.toString());

        Object refObj = payload.get("referenceId");
        Long refId = null;
        if (refObj != null) {
            refId = refObj instanceof Integer i ? i.longValue()
                  : refObj instanceof Long l ? l
                  : Long.parseLong(refObj.toString());
        }

        Notification n = Notification.builder()
                .userId(userId)
                .title(String.valueOf(payload.get("title")))
                .message(String.valueOf(payload.get("message")))
                .type(payload.get("type") != null ? String.valueOf(payload.get("type")) : "SYSTEM")
                .referenceId(refId)
                .read(false)
                .build();
        return repo.save(n);
    }

    public List<Notification> getAll(Long userId) {
        return repo.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Notification> getUnread(Long userId) {
        return repo.findByUserIdAndReadFalseOrderByCreatedAtDesc(userId);
    }

    public long getUnreadCount(Long userId) {
        return repo.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public void markRead(Long notificationId, Long userId) {
        repo.findById(notificationId).ifPresent(n -> {
            if (n.getUserId().equals(userId)) {
                n.setRead(true);
                n.setReadAt(LocalDateTime.now());
                repo.save(n);
            }
        });
    }

    @Transactional
    public int markAllRead(Long userId) {
        return repo.markAllReadByUserId(userId);
    }
}
