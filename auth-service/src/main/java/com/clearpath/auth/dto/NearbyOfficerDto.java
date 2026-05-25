package com.clearpath.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class NearbyOfficerDto {
    private Long   officerId;
    private String name;
    private String phone;
    private Double latitude;
    private Double longitude;
    private String badgeNumber;
    private String currentCity;
    private boolean verified;
}
