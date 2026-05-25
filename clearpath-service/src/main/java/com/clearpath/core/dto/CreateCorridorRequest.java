package com.clearpath.core.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateCorridorRequest {

    // Patient details
    private String patientCondition;
    private String patientAge;
    private String emergencyType;

    // Incident (ambulance current location)
    @NotNull
    private Double incidentLatitude;
    @NotNull
    private Double incidentLongitude;
    private String incidentAddress;
    private String incidentCity;

    // Hospital destination
    private String hospitalName;
    @NotNull
    private Double hospitalLatitude;
    @NotNull
    private Double hospitalLongitude;
    private String hospitalAddress;
}
