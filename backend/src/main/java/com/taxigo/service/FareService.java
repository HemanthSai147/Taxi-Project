package com.taxigo.service;

import com.taxigo.dto.response.FareEstimateResponse;
import com.taxigo.entity.enums.VehicleCategory;
import java.math.BigDecimal;
import java.util.List;

public interface FareService {
    List<FareEstimateResponse> estimateAllCategories(BigDecimal distanceKm, BigDecimal pickupLat, BigDecimal pickupLng);
    FareEstimateResponse estimateForCategory(VehicleCategory category, BigDecimal distanceKm,
                                              BigDecimal surgeMultiplier, BigDecimal pickupLat, BigDecimal pickupLng);
    BigDecimal calculateActualFare(VehicleCategory category, BigDecimal distanceKm, BigDecimal surgeMultiplier);
    BigDecimal calculateSurgeMultiplier();
    BigDecimal applyPromoDiscount(BigDecimal fare, String promoType, BigDecimal promoValue, BigDecimal maxDiscount);
}
