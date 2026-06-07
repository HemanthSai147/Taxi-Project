package com.taxigo.repository;

import com.taxigo.entity.Booking;
import com.taxigo.entity.enums.BookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    Optional<Booking> findByBookingRef(String ref);
    Page<Booking> findByCustomerIdOrderByCreatedAtDesc(Long customerId, Pageable pageable);
    Page<Booking> findByDriverIdOrderByCreatedAtDesc(Long driverId, Pageable pageable);
    List<Booking> findByStatusIn(List<BookingStatus> statuses);
    long countByStatus(BookingStatus status);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.createdAt BETWEEN :from AND :to")
    long countByDateRange(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("SELECT SUM(b.actualFare) FROM Booking b WHERE b.status = 'COMPLETED' AND b.createdAt BETWEEN :from AND :to")
    BigDecimal sumRevenueByDateRange(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("SELECT b FROM Booking b WHERE b.driver.id = :driverId AND b.status = 'PENDING' ORDER BY b.createdAt ASC")
    List<Booking> findPendingForDriver(@Param("driverId") Long driverId);
}
