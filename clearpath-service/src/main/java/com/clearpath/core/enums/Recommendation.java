package com.clearpath.core.enums;

public enum Recommendation {
    GO,               // Route is clear — proceed immediately
    WAIT,             // Officers clearing — wait a few minutes
    FIND_ALTERNATIVE, // Blocked — use a different route
    NO_OFFICERS       // No traffic police assigned to this corridor
}
