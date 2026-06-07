package com.taxigo.repository;

import com.taxigo.entity.Rating;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface RatingRepository extends JpaRepository<Rating, Long> {
    Optional<Rating> findByBookingId(Long bookingId);
    Page<Rating> findByRevieweeIdOrderByCreatedAtDesc(Long revieweeId, Pageable pageable);

    @Query("SELECT AVG(r.rating) FROM Rating r WHERE r.reviewee.id = :userId")
    Double findAvgRatingByUserId(@Param("userId") Long userId);
}
