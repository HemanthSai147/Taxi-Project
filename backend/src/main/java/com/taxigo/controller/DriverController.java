package com.taxigo.controller;

import com.taxigo.dto.request.DriverRegisterRequest;
import com.taxigo.dto.response.ApiResponse;
import com.taxigo.entity.User;
import com.taxigo.service.BookingService;
import com.taxigo.service.DriverService;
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
import java.math.BigDecimal;
import java.util.Map;

@Tag(name = "Driver", description = "Driver registration, availability, ride management")
@RestController
@RequestMapping("/driver")
@RequiredArgsConstructor
public class DriverController {

    private final DriverService driverService;
    private final BookingService bookingService;

    @Operation(summary = "Register as a new driver")
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<?>> register(@Valid @RequestBody DriverRegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(driverService.registerDriver(request), "Driver registered – pending approval"));
    }

    @Operation(summary = "Get driver profile")
    @GetMapping("/profile")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<ApiResponse<?>> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(driverService.getDriverProfile(user)));
    }

    @Operation(summary = "Toggle driver online/offline status")
    @PatchMapping("/availability")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<ApiResponse<?>> toggleAvailability(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(driverService.toggleAvailability(user)));
    }

    @Operation(summary = "Update driver GPS location")
    @PatchMapping("/location")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<ApiResponse<?>> updateLocation(
            @RequestBody Map<String, BigDecimal> body,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(
            driverService.updateLocation(body.get("latitude"), body.get("longitude"), user)));
    }

    @Operation(summary = "Get driver's ride history")
    @GetMapping("/rides")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<ApiResponse<?>> myRides(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal User user) {
        var driver = driverService.getDriverProfile(user);
        var pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success(bookingService.getDriverBookings(driver.getId(), pageable)));
    }
}
