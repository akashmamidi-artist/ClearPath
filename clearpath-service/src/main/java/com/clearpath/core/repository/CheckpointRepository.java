package com.clearpath.core.repository;

import com.clearpath.core.entity.Checkpoint;
import com.clearpath.core.enums.CheckpointResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CheckpointRepository extends JpaRepository<Checkpoint, Long> {

    List<Checkpoint> findByCorridorIdOrderBySequenceOrder(Long corridorId);

    Optional<Checkpoint> findByCorridorIdAndOfficerId(Long corridorId, Long officerId);

    @Query("""
        SELECT c FROM Checkpoint c
        WHERE c.officerId = :officerId
          AND c.result = 'PENDING'
        ORDER BY c.notifiedAt DESC
        """)
    List<Checkpoint> findPendingByOfficerId(@Param("officerId") Long officerId);

    @Query("""
        SELECT c FROM Checkpoint c
        WHERE c.officerId = :officerId
          AND c.result IN ('PENDING', 'CLEARING')
        ORDER BY c.notifiedAt DESC
        """)
    List<Checkpoint> findActiveByOfficerId(@Param("officerId") Long officerId);

    List<Checkpoint> findByCorridorIdAndResult(Long corridorId, CheckpointResult result);
}
