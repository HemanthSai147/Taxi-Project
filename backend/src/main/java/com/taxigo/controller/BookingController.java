package com.taxigo.controller;

import com.taxigo.dto.request.BookingRequest;
import com.taxigo.dto.request.FareEstimateRequest;
import com.taxigo.dto.response.ApiResponse;
import com.taxigo.entity.User;
import com.taxigo.service.BookingService;
import com.taxigo.service.FareService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@Tag(name = "Bookings", description = "Taxi booking operations")
@RestController
@RequestMapping("/bookings")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class BookingController {

    private final BookingService bookingService;
    private final FareService fareService;

    @Operation(summary = "Estimate fare for all vehicle categories")
    @PostMapping("/fare-estimate")
    public ResponseEntity<ApiResponse<?>> estimateFare(@Valid @RequestBody FareEstimateRequest request) {
        var estimates = fareService.estimateAllCategories(
            com.taxigo.util.GeoUtil.haversineDistance(
                request.getPickupLatitude(), request.getPickupLongitude(),
                request.getDropLatitude(), request.getDropLongitude()),
            request.getPickupLatitude(), request.getPickupLongitude());
        return ResponseEntity.ok(ApiResponse.success(estimates));
    }

    @Operation(summary = "Create a new booking")
    @PostMapping
    public ResponseEntity<ApiResponse<?>> createBooking(
            @Valid @RequestBody BookingRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(bookingService.createBooking(request, user), "Booking created!"));
    }

    @Operation(summary = "Schedule a future ride")
    @PostMapping("/schedule")
    public ResponseEntity<ApiResponse<?>> scheduleBooking(
            @Valid @RequestBody BookingRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(bookingService.scheduleBooking(request, user), "Ride scheduled!"));
    }

    @Operation(summary = "Get booking by ID")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<?>> getBooking(
            @PathVariable Long id, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getBookingById(id, user)));
    }

    @Operation(summary = "Get booking by reference number")
    @GetMapping("/ref/{ref}")
    public ResponseEntity<ApiResponse<?>> getBookingByRef(
            @PathVariable String ref, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getBookingByRef(ref, user)));
    }

    @Operation(summary = "Get current user's booking history")
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<?>> myBookings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal User user) {
        var pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success(bookingService.getUserBookings(user.getId(), pageable)));
    }

    @Operation(summary = "Cancel a booking")
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<?>> cancelBooking(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body,
            @AuthenticationPrincipal User user) {
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(ApiResponse.success(bookingService.cancelBooking(id, reason, user)));
    }

    @Operation(summary = "Driver accepts a booking")
    @PatchMapping("/{id}/accept")
    public ResponseEntity<ApiResponse<?>> acceptBooking(
            @PathVariable Long id, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.acceptBooking(id, user)));
    }

    @Operation(summary = "Driver starts the ride (OTP verification)")
    @PatchMapping("/{id}/start")
    public ResponseEntity<ApiResponse<?>> startRide(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.startRide(id, body.get("otp"), user)));
    }

    @Operation(summary = "Driver marks ride as completed")
    @PatchMapping("/{id}/complete")
    public ResponseEntity<ApiResponse<?>> completeRide(
            @PathVariable Long id, @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.completeRide(id, user)));
    }
}
