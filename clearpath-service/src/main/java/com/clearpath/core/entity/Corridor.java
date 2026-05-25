package com.clearpath.core.entity;

import com.clearpath.core.enums.CorridorStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "corridors")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Corridor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Who requested it
    private Long driverId;
    private String driverName;

    // Patient info
    private String patientCondition;
    private String patientAge;
    private String emergencyType;   // CARDIAC, TRAUMA, STROKE, etc.

    // Incident location (ambulance pickup)
    private Double incidentLatitude;
    private Double incidentLongitude;
    private String incidentAddress;
    private String incidentCity;

    // Destination
    private String hospitalName;
    private Double hospitalLatitude;
    private Double hospitalLongitude;
    private String hospitalAddress;

    // Route info
    private Double distanceKm;
    private Integer estimatedMinutes;

    // Checkpoint summary
    @Builder.Default
    private Integer totalCheckpoints = 0;
    @Builder.Default
    private Integer clearedCheckpoints = 0;
    @Builder.Default
    private Integer clearingCheckpoints = 0;
    @Builder.Default
    private Integer blockedCheckpoints = 0;
    @Builder.Default
    private Integer pendingCheckpoints = 0;

    // Clearance score 0–100
    @Builder.Default
    private Integer clearanceScore = 0;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private CorridorStatus status = CorridorStatus.PENDING;

    // Optional: police reference number / case ID
    private String caseReference;

    // Dispatcher who approved (optional)
    private Long dispatcherId;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    private LocalDateTime completedAt;
}
