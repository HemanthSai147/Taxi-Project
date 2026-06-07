package com.taxigo.service;

import com.taxigo.dto.request.BookingRequest;
import com.taxigo.dto.response.BookingResponse;
import com.taxigo.dto.response.PageResponse;
import com.taxigo.entity.User;
import org.springframework.data.domain.Pageable;

public interface BookingService {
    BookingResponse createBooking(BookingRequest request, User customer);
    BookingResponse getBookingById(Long id, User requester);
    BookingResponse getBookingByRef(String ref, User requester);
    PageResponse<BookingResponse> getUserBookings(Long userId, Pageable pageable);
    PageResponse<BookingResponse> getDriverBookings(Long driverId, Pageable pageable);
    BookingResponse cancelBooking(Long id, String reason, User requester);
    BookingResponse acceptBooking(Long id, User driver);
    BookingResponse startRide(Long id, String otp, User driver);
    BookingResponse completeRide(Long id, User driver);
    BookingResponse scheduleBooking(BookingRequest request, User customer);
}
