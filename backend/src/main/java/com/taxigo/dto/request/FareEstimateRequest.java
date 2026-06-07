package com.taxigo.dto.request;

import com.taxigo.entity.enums.VehicleCategory;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class FareEstimateRequest {
    @NotNull private BigDecimal pickupLatitude;
    @NotNull private BigDecimal pickupLongitude;
    @NotNull private BigDecimal dropLatitude;
    @NotNull private BigDecimal dropLongitude;
    @NotNull private VehicleCategory vehicleCategory;
}
