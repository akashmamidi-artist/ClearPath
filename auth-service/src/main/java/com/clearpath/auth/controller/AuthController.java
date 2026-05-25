package com.clearpath.auth.controller;

import com.clearpath.auth.dto.*;
import com.clearpath.auth.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("ClearPath Auth Service is running");
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest req) {
        try {
            AuthResponse response = authService.register(req);
            return ResponseEntity.ok(ApiResponse.ok("Registration successful", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest req) {
        try {
            AuthResponse response = authService.login(req);
            return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<AuthResponse>> getProfile(
            @RequestHeader("X-User-Id") String userId) {
        try {
            AuthResponse profile = authService.getProfile(Long.parseLong(userId));
            return ResponseEntity.ok(ApiResponse.ok(profile));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/location")
    public ResponseEntity<ApiResponse<AuthResponse>> updateLocation(
            @RequestHeader("X-User-Id") String userId,
            @RequestBody UpdateLocationRequest req) {
        try {
            AuthResponse updated = authService.updateLocation(Long.parseLong(userId), req);
            return ResponseEntity.ok(ApiResponse.ok("Location updated", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Internal endpoint: called by clearpath-service to find nearby traffic police.
     */
    @GetMapping("/internal/nearby-officers")
    public ResponseEntity<ApiResponse<List<NearbyOfficerDto>>> getNearbyOfficers(
            @RequestParam double lat,
            @RequestParam double lon,
            @RequestParam(defaultValue = "5.0") double radiusKm) {
        try {
            List<NearbyOfficerDto> officers = authService.getNearbyOfficers(lat, lon, radiusKm);
            return ResponseEntity.ok(ApiResponse.ok(officers));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/internal/user/{id}")
    public ResponseEntity<ApiResponse<AuthResponse>> getUserById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(authService.getProfile(id)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
