package com.clearpath.core.repository;

import com.clearpath.core.entity.Corridor;
import com.clearpath.core.enums.CorridorStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CorridorRepository extends JpaRepository<Corridor, Long> {

    List<Corridor> findByDriverIdOrderByCreatedAtDesc(Long driverId);

    List<Corridor> findByStatusNotInOrderByCreatedAtDesc(List<CorridorStatus> excludedStatuses);

    List<Corridor> findByStatusInOrderByCreatedAtDesc(List<CorridorStatus> statuses);

    List<Corridor> findAllByOrderByCreatedAtDesc();
}
