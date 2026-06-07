package com.taxigo.service.impl;

import com.taxigo.dto.request.RatingRequest;
import com.taxigo.dto.response.ApiResponse;
import com.taxigo.entity.*;
import com.taxigo.entity.enums.BookingStatus;
import com.taxigo.entity.enums.Role;
import com.taxigo.exception.BusinessException;
import com.taxigo.exception.ResourceNotFoundException;
import com.taxigo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class RatingServiceImpl {

    private final BookingRepository bookingRepository;
    private final RatingRepository ratingRepository;
    private final DriverRepository driverRepository;

    public ApiResponse<?> submitRating(RatingRequest request, User reviewer) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", request.getBookingId()));

        if (booking.getStatus() != BookingStatus.COMPLETED)
            throw new BusinessException("Can only rate completed rides");
        if (ratingRepository.findByBookingId(request.getBookingId()).isPresent())
            throw new BusinessException("You have already rated this ride");

        User reviewee;
        Role reviewerRole;
        if (reviewer.getRole() == Role.CUSTOMER) {
            reviewee = booking.getDriver().getUser();
            reviewerRole = Role.CUSTOMER;
        } else {
            reviewee = booking.getCustomer();
            reviewerRole = Role.DRIVER;
        }

        Rating rating = Rating.builder()
                .booking(booking).reviewer(reviewer).reviewee(reviewee)
                .reviewerRole(reviewerRole).rating(request.getRating())
                .comment(request.getComment()).build();
        ratingRepository.save(rating);

        // Update driver's average rating
        if (reviewer.getRole() == Role.CUSTOMER) {
            Driver driver = booking.getDriver();
            Double avg = ratingRepository.findAvgRatingByUserId(reviewee.getId());
            if (avg != null) {
                driver.setAvgRating(java.math.BigDecimal.valueOf(avg).setScale(2, java.math.RoundingMode.HALF_UP));
            }
            driver.setRatingCount(driver.getRatingCount() + 1);
            driverRepository.save(driver);
        }

        return ApiResponse.success(null, "Rating submitted successfully!");
    }
}
