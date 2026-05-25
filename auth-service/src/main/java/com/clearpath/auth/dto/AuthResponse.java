package com.clearpath.auth.dto;

import com.clearpath.auth.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AuthResponse {
    private String token;
    private Long   userId;
    private String name;
    private String email;
    private Role   role;
    private String phone;
    private Double latitude;
    private Double longitude;
    private String currentCity;
    private String badgeNumber;
    private boolean verified;
}
