package com.clearpath.core.controller;

import com.clearpath.core.dto.*;
import com.clearpath.core.entity.Checkpoint;
import com.clearpath.core.entity.Corridor;
import com.clearpath.core.service.CorridorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class CorridorController {

    private final CorridorService corridorService;

    // ─── AMBULANCE DRIVER ────────────────────────────────────────────────────

    /**
     * POST /api/corridors — Create a new corridor clearance request
     */
    @PostMapping("/api/corridors")
    public ResponseEntity<ApiResponse<Corridor>> createCorridor(
            @RequestHeader("X-User-Id")   String userId,
            @RequestHeader("X-User-Name") String userName,
            @Valid @RequestBody CreateCorridorRequest req) {
        try {
            Corridor corridor = corridorService.createCorridor(Long.parseLong(userId), userName, req);
            return ResponseEntity.ok(ApiResponse.ok("Corridor request created. Traffic police notified.", corridor));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/corridors/{id}/status — Live status with checkpoint details
     */
    @GetMapping("/api/corridors/{id}/status")
    public ResponseEntity<ApiResponse<CorridorStatusResponse>> getStatus(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(corridorService.getStatus(id)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/corridors/my — Driver's own corridor requests
     */
    @GetMapping("/api/corridors/my")
    public ResponseEntity<ApiResponse<List<CorridorSummary>>> getMyCorridor(
            @RequestHeader("X-User-Id") String userId) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(corridorService.getMyCorridors(Long.parseLong(userId))));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * PUT /api/corridors/{id}/complete — Mark as arrived at hospital
     */
    @PutMapping("/api/corridors/{id}/complete")
    public ResponseEntity<ApiResponse<Corridor>> complete(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") String userId) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Corridor completed", corridorService.complete(id, Long.parseLong(userId))));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * PUT /api/corridors/{id}/cancel
     */
    @PutMapping("/api/corridors/{id}/cancel")
    public ResponseEntity<ApiResponse<Corridor>> cancel(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") String userId) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Corridor cancelled", corridorService.cancel(id, Long.parseLong(userId))));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ─── TRAFFIC POLICE ──────────────────────────────────────────────────────

    /**
     * GET /api/officers/checkpoints — Officer's pending/active checkpoints
     */
    @GetMapping("/api/officers/checkpoints")
    public ResponseEntity<ApiResponse<List<Checkpoint>>> getMyCheckpoints(
            @RequestHeader("X-User-Id") String userId) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(corridorService.getOfficerActiveCheckpoints(Long.parseLong(userId))));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * PUT /api/corridors/{corridorId}/checkpoints — Officer updates checkpoint status
     */
    @PutMapping("/api/corridors/{corridorId}/checkpoints")
    public ResponseEntity<ApiResponse<Checkpoint>> updateCheckpoint(
            @PathVariable Long corridorId,
            @RequestHeader("X-User-Id") String userId,
            @Valid @RequestBody UpdateCheckpointRequest req) {
        try {
            Checkpoint cp = corridorService.updateCheckpoint(corridorId, Long.parseLong(userId), req);
            return ResponseEntity.ok(ApiResponse.ok("Checkpoint updated", cp));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ─── ADMIN / DISPATCHER ──────────────────────────────────────────────────

    /**
     * GET /api/corridors/active — All active corridors (dispatcher/admin view)
     */
    @GetMapping("/api/corridors/active")
    public ResponseEntity<ApiResponse<List<CorridorSummary>>> getActive() {
        try {
            return ResponseEntity.ok(ApiResponse.ok(corridorService.getActiveCorridors()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/corridors/all — All corridors
     */
    @GetMapping("/api/corridors/all")
    public ResponseEntity<ApiResponse<List<CorridorSummary>>> getAll() {
        try {
            return ResponseEntity.ok(ApiResponse.ok(corridorService.getAllCorridors()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/corridors/{id} — Full corridor details
     */
    @GetMapping("/api/corridors/{id}")
    public ResponseEntity<ApiResponse<CorridorStatusResponse>> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok(corridorService.getStatus(id)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
