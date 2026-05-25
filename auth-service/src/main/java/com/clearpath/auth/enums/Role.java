package com.clearpath.auth.enums;

public enum Role {
    REPORTER,         // General public — reports incidents, tracks nearby ambulances
    TRAFFIC_POLICE,   // Manages intersection clearance along the corridor
    AMBULANCE_DRIVER, // Creates corridor requests, receives live route guidance
    DISPATCHER,       // Emergency dispatch operator — monitors all active corridors
    ADMIN             // Full system access
}
