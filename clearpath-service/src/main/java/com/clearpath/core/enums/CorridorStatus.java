package com.clearpath.core.enums;

public enum CorridorStatus {
    PENDING,       // Just created, notifying officers
    IN_PROGRESS,   // Officers are responding
    ROUTE_READY,   // Score >= threshold — ambulance can go
    PARTIALLY_BLOCKED, // Some checkpoints blocked but route passable
    BLOCKED,       // Critical blockage — find alternative
    COMPLETED,     // Ambulance arrived at hospital
    CANCELLED      // Cancelled by driver or dispatcher
}
