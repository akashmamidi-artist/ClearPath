package com.clearpath.core.enums;

public enum CheckpointResult {
    PENDING,       // Officer notified, no response yet
    CLEARING,      // Officer is actively clearing the intersection
    CLEARED,       // Intersection is clear — ambulance can pass
    BLOCKED,       // Officer cannot clear — obstruction remains
    NOT_REACHABLE  // Officer did not respond within timeout
}
