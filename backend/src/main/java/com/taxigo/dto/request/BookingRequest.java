package com.taxigo.dto.request;

import com.taxigo.entity.enums.PaymentMethod;
import com.taxigo.entity.enums.VehicleCategory;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class BookingRequest {
    @NotBlank(message = "Pickup address is required")
    private String pickupAddress;

    @NotNull(message = "Pickup latitude is required")
    @DecimalMin("-90.0") @DecimalMax("90.0")
    private BigDecimal pickupLatitude;

    @NotNull(message = "Pickup longitude is required")
    @DecimalMin("-180.0") @DecimalMax("180.0")
    private BigDecimal pickupLongitude;

    @NotBlank(message = "Drop address is required")
    private String dropAddress;

    @NotNull(message = "Drop latitude is required")
    @DecimalMin("-90.0") @DecimalMax("90.0")
    private BigDecimal dropLatitude;

    @NotNull(message = "Drop longitude is required")
    @DecimalMin("-180.0") @DecimalMax("180.0")
    private BigDecimal dropLongitude;

    @NotNull(message = "Vehicle category is required")
    private VehicleCategory vehicleCategory;

    private PaymentMethod paymentMethod = PaymentMethod.CASH;

    private String promoCode;

    private LocalDateTime scheduledAt;

    private String notes;
}
