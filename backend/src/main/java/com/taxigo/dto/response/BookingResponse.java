package com.taxigo.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.taxigo.entity.enums.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class BookingResponse {
    private Long id;
    private String bookingRef;
    private UserResponse customer;
    private DriverResponse driver;
    private VehicleCategory vehicleCategory;
    private String pickupAddress;
    private BigDecimal pickupLatitude;
    private BigDecimal pickupLongitude;
    private String dropAddress;
    private BigDecimal dropLatitude;
    private BigDecimal dropLongitude;
    private BigDecimal distanceKm;
    private BigDecimal estimatedFare;
    private BigDecimal actualFare;
    private BigDecimal surgeMultiplier;
    private BookingStatus status;
    private String cancellationReason;
    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;
    private String otp;
    private String promoCode;
    private BigDecimal promoDiscount;
    private LocalDateTime scheduledAt;
    private LocalDateTime acceptedAt;
    private LocalDateTime pickupAt;
    private LocalDateTime completedAt;
    private LocalDateTime cancelledAt;
    private LocalDateTime createdAt;
    private Integer estimatedMinutes;
}
