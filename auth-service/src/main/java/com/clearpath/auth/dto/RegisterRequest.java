package com.clearpath.auth.dto;

import com.clearpath.auth.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {

    @NotBlank
    private String name;

    @NotBlank @Email
    private String email;

    @NotBlank @Size(min = 6)
    private String password;

    private String phone;

    private Role role = Role.REPORTER;

    // For officer accounts
    private String badgeNumber;
    private Double latitude;
    private Double longitude;
    private String currentCity;
}
