package com.clearpath.core.dto;

import com.clearpath.core.enums.CorridorStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data @Builder
public class CorridorSummary {
    private Long   id;
    private String hospitalName;
    private String incidentAddress;
    private String emergencyType;
    private String patientCondition;
    private CorridorStatus status;
    private Integer clearanceScore;
    private Integer totalCheckpoints;
    private Double  distanceKm;
    private LocalDateTime createdAt;
}
