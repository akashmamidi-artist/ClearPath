package com.clearpath.core.service;

import com.clearpath.core.client.AuthServiceClient;
import com.clearpath.core.client.NotificationServiceClient;
import com.clearpath.core.dto.*;
import com.clearpath.core.entity.Checkpoint;
import com.clearpath.core.entity.Corridor;
import com.clearpath.core.enums.CheckpointResult;
import com.clearpath.core.enums.CorridorStatus;
import com.clearpath.core.enums.Recommendation;
import com.clearpath.core.repository.CheckpointRepository;
import com.clearpath.core.repository.CorridorRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CorridorService {

    private final CorridorRepository     corridorRepo;
    private final CheckpointRepository   checkpointRepo;
    private final AuthServiceClient      authClient;
    private final NotificationServiceClient notifClient;

    @Value("${corridor.waypoints:8}")
    private int numWaypoints;

    @Value("${corridor.search.radius.km:4.0}")
    private double searchRadiusKm;

    @Value("${corridor.max.checkpoints:12}")
    private int maxCheckpoints;

    @Value("${corridor.score.go.threshold:65}")
    private int goThreshold;

    // ─── CREATE ───────────────────────────────────────────────────────────────

    @Transactional
    public Corridor createCorridor(Long driverId, String driverName, CreateCorridorRequest req) {
        double distKm = haversineDistance(
                req.getIncidentLatitude(), req.getIncidentLongitude(),
                req.getHospitalLatitude(), req.getHospitalLongitude());

        Corridor corridor = Corridor.builder()
                .driverId(driverId)
                .driverName(driverName)
                .patientCondition(req.getPatientCondition())
                .patientAge(req.getPatientAge())
                .emergencyType(req.getEmergencyType())
                .incidentLatitude(req.getIncidentLatitude())
                .incidentLongitude(req.getIncidentLongitude())
                .incidentAddress(req.getIncidentAddress())
                .incidentCity(req.getIncidentCity())
                .hospitalName(req.getHospitalName())
                .hospitalLatitude(req.getHospitalLatitude())
                .hospitalLongitude(req.getHospitalLongitude())
                .hospitalAddress(req.getHospitalAddress())
                .distanceKm(Math.round(distKm * 10.0) / 10.0)
                .estimatedMinutes((int) Math.ceil(distKm / 60.0 * 60)) // assume 60km/h
                .status(CorridorStatus.PENDING)
                .build();

        corridor = corridorRepo.save(corridor);

        // Async-style: assign and notify in same transaction
        try {
            assignAndNotifyCheckpoints(corridor);
        } catch (Exception e) {
            log.error("Failed to assign checkpoints for corridor {}: {}", corridor.getId(), e.getMessage());
        }

        return corridorRepo.findById(corridor.getId()).orElse(corridor);
    }

    private void assignAndNotifyCheckpoints(Corridor corridor) {
        List<double[]> waypoints = interpolateWaypoints(
                corridor.getIncidentLatitude(), corridor.getIncidentLongitude(),
                corridor.getHospitalLatitude(), corridor.getHospitalLongitude(),
                numWaypoints);

        // Find officers near each waypoint, de-duplicate by officer ID
        Map<Long, double[]> officerToWaypoint = new LinkedHashMap<>();
        Map<Long, Map<String, Object>> officerData = new LinkedHashMap<>();

        for (double[] wp : waypoints) {
            try {
                Map<String, Object> response = authClient.getNearbyOfficers(wp[0], wp[1], searchRadiusKm);
                Object dataObj = response.get("data");
                if (!(dataObj instanceof List<?> officers)) continue;

                for (Object o : officers) {
                    if (!(o instanceof Map<?, ?> officer)) continue;
                    Object idObj = officer.get("officerId");
                    if (idObj == null) continue;
                    Long id = idObj instanceof Integer i ? i.longValue()
                            : idObj instanceof Long l ? l
                            : Long.parseLong(idObj.toString());

                    if (!officerToWaypoint.containsKey(id)) {
                        officerToWaypoint.put(id, wp);
                        officerData.put(id, (Map<String, Object>) officer);
                        if (officerToWaypoint.size() >= maxCheckpoints) break;
                    }
                }
                if (officerToWaypoint.size() >= maxCheckpoints) break;
            } catch (Exception e) {
                log.warn("Failed to fetch officers for waypoint [{},{}]: {}", wp[0], wp[1], e.getMessage());
            }
        }

        if (officerToWaypoint.isEmpty()) {
            log.warn("No officers found for corridor {}", corridor.getId());
            corridor.setStatus(CorridorStatus.IN_PROGRESS);
            corridorRepo.save(corridor);
            return;
        }

        // Create checkpoints
        int seq = 0;
        List<Long> officerIds = new ArrayList<>(officerToWaypoint.keySet());

        for (Long officerId : officerIds) {
            double[] wp = officerToWaypoint.get(officerId);
            Map<String, Object> officer = officerData.get(officerId);
            double dist = haversineDistance(
                    corridor.getIncidentLatitude(), corridor.getIncidentLongitude(), wp[0], wp[1]);

            Checkpoint cp = Checkpoint.builder()
                    .corridorId(corridor.getId())
                    .officerId(officerId)
                    .officerName(safeStr(officer.get("name")))
                    .officerPhone(safeStr(officer.get("phone")))
                    .officerBadge(safeStr(officer.get("badgeNumber")))
                    .sequenceOrder(seq++)
                    .waypointLatitude(wp[0])
                    .waypointLongitude(wp[1])
                    .distanceFromIncidentKm(Math.round(dist * 10.0) / 10.0)
                    .result(CheckpointResult.PENDING)
                    .build();

            checkpointRepo.save(cp);

            // Notify officer
            try {
                notifyOfficer(officerId, corridor, cp);
            } catch (Exception e) {
                log.warn("Failed to notify officer {}: {}", officerId, e.getMessage());
            }
        }

        corridor.setTotalCheckpoints(officerIds.size());
        corridor.setPendingCheckpoints(officerIds.size());
        corridor.setStatus(CorridorStatus.IN_PROGRESS);
        corridorRepo.save(corridor);
    }

    // ─── UPDATE CHECKPOINT ────────────────────────────────────────────────────

    @Transactional
    public Checkpoint updateCheckpoint(Long corridorId, Long officerId, UpdateCheckpointRequest req) {
        Corridor corridor = corridorRepo.findById(corridorId)
                .orElseThrow(() -> new RuntimeException("Corridor not found: " + corridorId));

        Checkpoint cp = checkpointRepo.findByCorridorIdAndOfficerId(corridorId, officerId)
                .orElseThrow(() -> new RuntimeException("No checkpoint found for this officer on this corridor"));

        cp.setResult(req.getResult());
        cp.setOfficerNote(req.getOfficerNote());
        cp.setClearingEtaMinutes(req.getClearingEtaMinutes());
        cp.setRespondedAt(LocalDateTime.now());
        checkpointRepo.save(cp);

        recalculateAndUpdate(corridor);

        // Notify ambulance driver
        try {
            notifyDriver(corridor, cp);
        } catch (Exception e) {
            log.warn("Failed to notify driver: {}", e.getMessage());
        }

        return cp;
    }

    private void recalculateAndUpdate(Corridor corridor) {
        List<Checkpoint> checkpoints = checkpointRepo.findByCorridorIdOrderBySequenceOrder(corridor.getId());

        int cleared = 0, clearing = 0, blocked = 0, pending = 0;
        int totalScore = 0;

        for (Checkpoint cp : checkpoints) {
            switch (cp.getResult()) {
                case CLEARED       -> { cleared++;  totalScore += 100; }
                case CLEARING      -> { clearing++; totalScore += 60;  }
                case PENDING       -> { pending++;  totalScore += 30;  }
                case BLOCKED       -> blocked++;
                case NOT_REACHABLE -> totalScore += 10;
            }
        }

        int total = checkpoints.size();
        int score = total > 0 ? totalScore / total : 0;

        corridor.setClearedCheckpoints(cleared);
        corridor.setClearingCheckpoints(clearing);
        corridor.setBlockedCheckpoints(blocked);
        corridor.setPendingCheckpoints(pending);
        corridor.setClearanceScore(score);

        // Determine status
        CorridorStatus newStatus;
        if (score >= goThreshold) {
            newStatus = CorridorStatus.ROUTE_READY;
        } else if (blocked > 0 && blocked >= total / 2) {
            newStatus = CorridorStatus.BLOCKED;
        } else if (blocked > 0) {
            newStatus = CorridorStatus.PARTIALLY_BLOCKED;
        } else {
            newStatus = CorridorStatus.IN_PROGRESS;
        }
        corridor.setStatus(newStatus);
        corridorRepo.save(corridor);
    }

    // ─── GET STATUS ───────────────────────────────────────────────────────────

    public CorridorStatusResponse getStatus(Long corridorId) {
        Corridor corridor = corridorRepo.findById(corridorId)
                .orElseThrow(() -> new RuntimeException("Corridor not found"));

        List<Checkpoint> checkpoints = checkpointRepo.findByCorridorIdOrderBySequenceOrder(corridorId);

        List<CorridorStatusResponse.CheckpointDetail> details = checkpoints.stream()
                .map(cp -> CorridorStatusResponse.CheckpointDetail.builder()
                        .id(cp.getId())
                        .sequenceOrder(cp.getSequenceOrder())
                        .officerId(cp.getOfficerId())
                        .officerName(cp.getOfficerName())
                        .officerPhone(cp.getOfficerPhone())
                        .officerBadge(cp.getOfficerBadge())
                        .intersectionName(cp.getIntersectionName())
                        .waypointLatitude(cp.getWaypointLatitude())
                        .waypointLongitude(cp.getWaypointLongitude())
                        .distanceFromIncidentKm(cp.getDistanceFromIncidentKm())
                        .result(cp.getResult().name())
                        .officerNote(cp.getOfficerNote())
                        .clearingEtaMinutes(cp.getClearingEtaMinutes())
                        .notifiedAt(cp.getNotifiedAt() != null ? cp.getNotifiedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : null)
                        .respondedAt(cp.getRespondedAt() != null ? cp.getRespondedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : null)
                        .build())
                .collect(Collectors.toList());

        Recommendation rec = computeRecommendation(corridor);
        String recDetail    = buildRecommendationDetail(corridor, rec);
        int eta = computeEtaMinutes(checkpoints);

        return CorridorStatusResponse.builder()
                .corridorId(corridor.getId())
                .status(corridor.getStatus())
                .driverName(corridor.getDriverName())
                .hospitalName(corridor.getHospitalName())
                .incidentAddress(corridor.getIncidentAddress())
                .distanceKm(corridor.getDistanceKm())
                .estimatedMinutes(corridor.getEstimatedMinutes())
                .emergencyType(corridor.getEmergencyType())
                .patientCondition(corridor.getPatientCondition())
                .clearanceScore(corridor.getClearanceScore())
                .totalCheckpoints(corridor.getTotalCheckpoints())
                .clearedCount(corridor.getClearedCheckpoints())
                .clearingCount(corridor.getClearingCheckpoints())
                .blockedCount(corridor.getBlockedCheckpoints())
                .pendingCount(corridor.getPendingCheckpoints())
                .recommendation(rec)
                .recommendationDetail(recDetail)
                .estimatedClearTimeMinutes(eta)
                .checkpoints(details)
                .createdAt(corridor.getCreatedAt())
                .updatedAt(corridor.getUpdatedAt())
                .build();
    }

    private Recommendation computeRecommendation(Corridor corridor) {
        if (corridor.getTotalCheckpoints() == 0) return Recommendation.NO_OFFICERS;
        int total   = corridor.getTotalCheckpoints();
        int blocked = corridor.getBlockedCheckpoints();
        int score   = corridor.getClearanceScore();

        if (score >= goThreshold)              return Recommendation.GO;
        if (blocked > 0 && blocked >= total / 2) return Recommendation.FIND_ALTERNATIVE;
        if (corridor.getClearingCheckpoints() > 0) return Recommendation.WAIT;
        return Recommendation.WAIT;
    }

    private String buildRecommendationDetail(Corridor corridor, Recommendation rec) {
        return switch (rec) {
            case GO               -> String.format("%d/%d checkpoints cleared. Score: %d/100. Route is safe to proceed.",
                    corridor.getClearedCheckpoints(), corridor.getTotalCheckpoints(), corridor.getClearanceScore());
            case WAIT             -> String.format("%d officer(s) are actively clearing. Estimated wait: %d–%d minutes.",
                    corridor.getClearingCheckpoints(),
                    corridor.getClearingCheckpoints() * 2,
                    corridor.getClearingCheckpoints() * 5);
            case FIND_ALTERNATIVE -> String.format("%d/%d checkpoints blocked. Consider an alternate route.",
                    corridor.getBlockedCheckpoints(), corridor.getTotalCheckpoints());
            case NO_OFFICERS      -> "No traffic police officers are available on this route right now.";
        };
    }

    private int computeEtaMinutes(List<Checkpoint> checkpoints) {
        return checkpoints.stream()
                .filter(cp -> cp.getResult() == CheckpointResult.CLEARING
                           && cp.getClearingEtaMinutes() != null)
                .mapToInt(Checkpoint::getClearingEtaMinutes)
                .max().orElse(0);
    }

    // ─── QUERIES ──────────────────────────────────────────────────────────────

    public List<CorridorSummary> getMyCorridors(Long driverId) {
        return corridorRepo.findByDriverIdOrderByCreatedAtDesc(driverId)
                .stream().map(this::toSummary).collect(Collectors.toList());
    }

    public List<CorridorSummary> getActiveCorridors() {
        return corridorRepo.findByStatusInOrderByCreatedAtDesc(
                List.of(CorridorStatus.PENDING, CorridorStatus.IN_PROGRESS,
                        CorridorStatus.ROUTE_READY, CorridorStatus.PARTIALLY_BLOCKED))
                .stream().map(this::toSummary).collect(Collectors.toList());
    }

    public List<CorridorSummary> getAllCorridors() {
        return corridorRepo.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toSummary).collect(Collectors.toList());
    }

    @Transactional
    public Corridor complete(Long corridorId, Long driverId) {
        Corridor c = corridorRepo.findById(corridorId)
                .orElseThrow(() -> new RuntimeException("Corridor not found"));
        if (!c.getDriverId().equals(driverId)) throw new RuntimeException("Not your corridor");
        c.setStatus(CorridorStatus.COMPLETED);
        c.setCompletedAt(LocalDateTime.now());
        return corridorRepo.save(c);
    }

    @Transactional
    public Corridor cancel(Long corridorId, Long driverId) {
        Corridor c = corridorRepo.findById(corridorId)
                .orElseThrow(() -> new RuntimeException("Corridor not found"));
        c.setStatus(CorridorStatus.CANCELLED);
        return corridorRepo.save(c);
    }

    public List<Checkpoint> getOfficerActiveCheckpoints(Long officerId) {
        return checkpointRepo.findActiveByOfficerId(officerId);
    }

    // ─── HELPERS ──────────────────────────────────────────────────────────────

    private List<double[]> interpolateWaypoints(
            double fromLat, double fromLon,
            double toLat, double toLon, int n) {
        List<double[]> points = new ArrayList<>();
        for (int i = 1; i <= n; i++) {
            double t = (double) i / (n + 1);
            points.add(new double[]{
                    fromLat + t * (toLat - fromLat),
                    fromLon + t * (toLon - fromLon)
            });
        }
        return points;
    }

    public static double haversineDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private CorridorSummary toSummary(Corridor c) {
        return CorridorSummary.builder()
                .id(c.getId())
                .hospitalName(c.getHospitalName())
                .incidentAddress(c.getIncidentAddress())
                .emergencyType(c.getEmergencyType())
                .patientCondition(c.getPatientCondition())
                .status(c.getStatus())
                .clearanceScore(c.getClearanceScore())
                .totalCheckpoints(c.getTotalCheckpoints())
                .distanceKm(c.getDistanceKm())
                .createdAt(c.getCreatedAt())
                .build();
    }

    private String safeStr(Object o) {
        return o != null ? o.toString() : null;
    }

    private void notifyOfficer(Long officerId, Corridor corridor, Checkpoint cp) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("userId", officerId);
        payload.put("title", "🚨 AMBULANCE CORRIDOR CLEARANCE REQUEST");
        payload.put("message", String.format(
                "An ambulance is heading to %s. Your intersection (#%d, %.1fkm from incident) needs clearing. Patient: %s. Respond NOW.",
                corridor.getHospitalName(),
                cp.getSequenceOrder() + 1,
                cp.getDistanceFromIncidentKm(),
                corridor.getPatientCondition() != null ? corridor.getPatientCondition() : "Emergency"));
        payload.put("type",       "CORRIDOR_CLEARANCE");
        payload.put("referenceId", corridor.getId());
        notifClient.createNotification(payload);
    }

    private void notifyDriver(Corridor corridor, Checkpoint cp) {
        String resultMsg = switch (cp.getResult()) {
            case CLEARED  -> "✅ CLEARED — Checkpoint #" + (cp.getSequenceOrder() + 1) + " is clear!";
            case CLEARING -> "🔄 CLEARING — Officer at checkpoint #" + (cp.getSequenceOrder() + 1)
                    + " is clearing. ETA: " + (cp.getClearingEtaMinutes() != null ? cp.getClearingEtaMinutes() + " min" : "a few minutes");
            case BLOCKED  -> "🔴 BLOCKED — Checkpoint #" + (cp.getSequenceOrder() + 1) + " cannot be cleared.";
            default       -> "Update from checkpoint #" + (cp.getSequenceOrder() + 1);
        };

        Map<String, Object> payload = new HashMap<>();
        payload.put("userId", corridor.getDriverId());
        payload.put("title",  "🚑 Route Update — " + corridor.getHospitalName());
        payload.put("message", resultMsg
                + (cp.getOfficerNote() != null ? " Note: " + cp.getOfficerNote() : "")
                + " Score: " + corridor.getClearanceScore() + "/100");
        payload.put("type",        "ROUTE_UPDATE");
        payload.put("referenceId", corridor.getId());
        notifClient.createNotification(payload);
    }
}
