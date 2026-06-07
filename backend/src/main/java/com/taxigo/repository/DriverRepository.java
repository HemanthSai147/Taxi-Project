package com.taxigo.repository;

import com.taxigo.entity.Driver;
import com.taxigo.entity.enums.DriverApprovalStatus;
import com.taxigo.entity.enums.VehicleCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface DriverRepository extends JpaRepository<Driver, Long> {
    Optional<Driver> findByUserId(Long userId);
    Optional<Driver> findByVehicleNumber(String vehicleNumber);
    Optional<Driver> findByLicenseNumber(String licenseNumber);
    List<Driver> findByIsAvailableTrueAndIsApprovedTrueAndVehicleCategory(VehicleCategory category);
    long countByApprovalStatus(DriverApprovalStatus status);
    Page<Driver> findByApprovalStatus(DriverApprovalStatus status, Pageable pageable);

    @Query("""
        SELECT d FROM Driver d
        WHERE d.isAvailable = true AND d.isApproved = true
        AND d.vehicleCategory = :category
        AND (6371 * acos(cos(radians(:lat)) * cos(radians(d.currentLatitude))
            * cos(radians(d.currentLongitude) - radians(:lng))
            + sin(radians(:lat)) * sin(radians(d.currentLatitude)))) < :radius
        ORDER BY (6371 * acos(cos(radians(:lat)) * cos(radians(d.currentLatitude))
            * cos(radians(d.currentLongitude) - radians(:lng))
            + sin(radians(:lat)) * sin(radians(d.currentLatitude)))) ASC
        """)
    List<Driver> findNearbyDrivers(@Param("lat") BigDecimal lat, @Param("lng") BigDecimal lng,
                                    @Param("radius") double radius, @Param("category") VehicleCategory category);
}
