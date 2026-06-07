package com.taxigo.dto.response;

import com.taxigo.entity.enums.VehicleCategory;
import lombok.*;
import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class FareEstimateResponse {
    private VehicleCategory category;
    private BigDecimal distanceKm;
    private BigDecimal baseFare;
    private BigDecimal distanceFare;
    private BigDecimal surgeMultiplier;
    private BigDecimal totalFare;
    private Integer estimatedMinutes;
    private Integer availableDrivers;
    private String categoryLabel;
    private String categoryDescription;
    private String categoryIcon;
}
