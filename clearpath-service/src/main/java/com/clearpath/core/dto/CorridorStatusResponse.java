package com.clearpath.core.dto;

import com.clearpath.core.enums.CorridorStatus;
import com.clearpath.core.enums.Recommendation;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data @Builder
public class CorridorStatusResponse {

    // Summary
    private Long   corridorId;
    private CorridorStatus status;
    private String driverName;
    private String hospitalName;
    private String incidentAddress;
    private Double distanceKm;
    private Integer estimatedMinutes;
    private String emergencyType;
    private String patientCondition;

    // Live score
    private Integer clearanceScore;
    private Integer totalCheckpoints;
    private Integer clearedCount;
    private Integer clearingCount;
    private Integer blockedCount;
    private Integer pendingCount;

    // Recommendation
    private Recommendation recommendation;
    private String         recommendationDetail;
    private Integer        estimatedClearTimeMinutes;

    // Per-checkpoint details
    private List<CheckpointDetail> checkpoints;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data @Builder
    public static class CheckpointDetail {
        private Long   id;
        private Integer sequenceOrder;
        private Long   officerId;
        private String officerName;
        private String officerPhone;
        private String officerBadge;
        private String intersectionName;
        private Double waypointLatitude;
        private Double waypointLongitude;
        private Double distanceFromIncidentKm;
        private String result;
        private String officerNote;
        private Integer clearingEtaMinutes;
        private String  notifiedAt;
        private String  respondedAt;
    }
}
