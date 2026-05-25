package com.clearpath.auth.dto;

import lombok.Data;

@Data
public class UpdateLocationRequest {
    private Double latitude;
    private Double longitude;
    private String currentCity;
}
