package com.clearpath.core.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

@FeignClient(name = "clearpath-notification-service")
public interface NotificationServiceClient {

    @PostMapping("/api/notifications/internal/create")
    Map<String, Object> createNotification(@RequestBody Map<String, Object> payload);
}
