package com.clearpath.core.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.Map;

@FeignClient(name = "clearpath-auth-service")
public interface AuthServiceClient {

    @GetMapping("/api/auth/internal/nearby-officers")
    Map<String, Object> getNearbyOfficers(
            @RequestParam("lat") double lat,
            @RequestParam("lon") double lon,
            @RequestParam(value = "radiusKm", defaultValue = "5.0") double radiusKm);

    @GetMapping("/api/auth/internal/user/{id}")
    Map<String, Object> getUserById(@PathVariable("id") Long id);
}
