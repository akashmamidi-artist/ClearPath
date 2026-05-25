package com.clearpath.auth.service;

import com.clearpath.auth.dto.*;
import com.clearpath.auth.entity.User;
import com.clearpath.auth.enums.Role;
import com.clearpath.auth.repository.UserRepository;
import com.clearpath.auth.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository  userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService      jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .phone(req.getPhone())
                .role(req.getRole() != null ? req.getRole() : Role.REPORTER)
                .badgeNumber(req.getBadgeNumber())
                .latitude(req.getLatitude())
                .longitude(req.getLongitude())
                .currentCity(req.getCurrentCity())
                .verified(false)
                .active(true)
                .build();

        user = userRepository.save(user);
        String token = jwtService.generateToken(user);
        return buildResponse(user, token);
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }
        if (!user.isActive()) {
            throw new RuntimeException("Account is deactivated. Contact admin.");
        }

        String token = jwtService.generateToken(user);
        return buildResponse(user, token);
    }

    @Transactional
    public AuthResponse updateLocation(Long userId, UpdateLocationRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setLatitude(req.getLatitude());
        user.setLongitude(req.getLongitude());
        if (req.getCurrentCity() != null) user.setCurrentCity(req.getCurrentCity());
        user = userRepository.save(user);
        return buildResponse(user, null);
    }

    public AuthResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return buildResponse(user, null);
    }

    public List<NearbyOfficerDto> getNearbyOfficers(double lat, double lon, double radiusKm) {
        return userRepository.findNearbyTrafficPolice(lat, lon, radiusKm)
                .stream().map(this::toOfficerDto).toList();
    }

    private AuthResponse buildResponse(User user, String token) {
        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .phone(user.getPhone())
                .latitude(user.getLatitude())
                .longitude(user.getLongitude())
                .currentCity(user.getCurrentCity())
                .badgeNumber(user.getBadgeNumber())
                .verified(user.isVerified())
                .build();
    }

    private NearbyOfficerDto toOfficerDto(User u) {
        return NearbyOfficerDto.builder()
                .officerId(u.getId())
                .name(u.getName())
                .phone(u.getPhone())
                .latitude(u.getLatitude())
                .longitude(u.getLongitude())
                .badgeNumber(u.getBadgeNumber())
                .currentCity(u.getCurrentCity())
                .verified(u.isVerified())
                .build();
    }
}
