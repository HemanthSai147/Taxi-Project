package com.taxigo.controller;

import com.taxigo.dto.response.ApiResponse;
import com.taxigo.entity.enums.DriverApprovalStatus;
import com.taxigo.repository.*;
import com.taxigo.service.DriverService;
import com.taxigo.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.Map;

@Tag(name = "Admin", description = "Admin dashboard and management")
@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final DriverRepository driverRepository;
    private final UserService userService;
    private final DriverService driverService;

    @Operation(summary = "Admin dashboard statistics")
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<?>> dashboard() {
        var now = LocalDateTime.now();
        var todayStart = now.toLocalDate().atStartOfDay();
        var monthStart = now.toLocalDate().withDayOfMonth(1).atStartOfDay();

        var stats = Map.of(
            "totalUsers",        userRepository.countByRole(com.taxigo.entity.enums.Role.CUSTOMER),
            "totalDrivers",      driverRepository.count(),
            "pendingDrivers",    driverRepository.countByApprovalStatus(DriverApprovalStatus.PENDING),
            "totalBookings",     bookingRepository.count(),
            "todayBookings",     bookingRepository.countByDateRange(todayStart, now),
            "monthBookings",     bookingRepository.countByDateRange(monthStart, now),
            "activeBookings",    bookingRepository.countByStatus(com.taxigo.entity.enums.BookingStatus.ONGOING),
            "monthRevenue",      bookingRepository.sumRevenueByDateRange(monthStart, now)
        );
        return ResponseEntity.ok(ApiResponse.success(stats, "Dashboard statistics"));
    }

    @Operation(summary = "List all users")
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<?>> listUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
            userService.getAllUsers(PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @Operation(summary = "Toggle user active status")
    @PatchMapping("/users/{id}/toggle")
    public ResponseEntity<ApiResponse<?>> toggleUser(@PathVariable Long id) {
        userService.toggleUserStatus(id);
        return ResponseEntity.ok(ApiResponse.success(null, "User status updated"));
    }

    @Operation(summary = "List all drivers with optional status filter")
    @GetMapping("/drivers")
    public ResponseEntity<ApiResponse<?>> listDrivers(
            @RequestParam(required = false) DriverApprovalStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
            driverService.getAllDrivers(status, PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @Operation(summary = "Approve or reject a driver")
    @PatchMapping("/drivers/{id}/approval")
    public ResponseEntity<ApiResponse<?>> approveDriver(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        DriverApprovalStatus status = DriverApprovalStatus.valueOf(body.get("status").toUpperCase());
        return ResponseEntity.ok(ApiResponse.success(
            driverService.approveDriver(id, status, body.get("reason")), "Driver status updated"));
    }

    @Operation(summary = "List all bookings")
    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<?>> listBookings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        var pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success(bookingRepository.findAll(pageable)));
    }
}
