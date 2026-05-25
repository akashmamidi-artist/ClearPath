package com.clearpath.core.entity;

import com.clearpath.core.enums.CheckpointResult;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "checkpoints")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Checkpoint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long corridorId;

    // Assigned officer
    private Long officerId;
    private String officerName;
    private String officerPhone;
    private String officerBadge;

    // Position on the route
    private Integer sequenceOrder;
    private Double  waypointLatitude;
    private Double  waypointLongitude;
    private Double  distanceFromIncidentKm;
    private String  intersectionName;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private CheckpointResult result = CheckpointResult.PENDING;

    private String officerNote;
    private Integer clearingEtaMinutes;

    @CreationTimestamp
    private LocalDateTime notifiedAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    private LocalDateTime respondedAt;
}
