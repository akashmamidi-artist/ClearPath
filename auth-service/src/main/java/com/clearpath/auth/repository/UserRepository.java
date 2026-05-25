package com.clearpath.auth.repository;

import com.clearpath.auth.entity.User;
import com.clearpath.auth.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findByRole(Role role);

    /**
     * Find traffic police within radius (km) of a given point using Haversine formula.
     */
    @Query("""
        SELECT u FROM User u
        WHERE u.role = 'TRAFFIC_POLICE'
          AND u.latitude IS NOT NULL
          AND u.longitude IS NOT NULL
          AND u.active = true
          AND (6371 * acos(
                cos(radians(:lat)) * cos(radians(u.latitude)) *
                cos(radians(u.longitude) - radians(:lon)) +
                sin(radians(:lat)) * sin(radians(u.latitude))
              )) <= :radiusKm
        ORDER BY (6371 * acos(
                cos(radians(:lat)) * cos(radians(u.latitude)) *
                cos(radians(u.longitude) - radians(:lon)) +
                sin(radians(:lat)) * sin(radians(u.latitude))
              )) ASC
        """)
    List<User> findNearbyTrafficPolice(
            @Param("lat") double lat,
            @Param("lon") double lon,
            @Param("radiusKm") double radiusKm);
}
