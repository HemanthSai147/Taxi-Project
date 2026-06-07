package com.taxigo.service.impl;

import com.taxigo.dto.response.FareEstimateResponse;
import com.taxigo.entity.enums.VehicleCategory;
import com.taxigo.repository.DriverRepository;
import com.taxigo.service.FareService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class FareServiceImpl implements FareService {

    private final DriverRepository driverRepository;

    // Mini (e.g. Maruti Alto, Wagon R)
    @Value("${app.fare.mini.base:40}") private BigDecimal miniBase;
    @Value("${app.fare.mini.per-km:12}") private BigDecimal miniPerKm;
    @Value("${app.fare.mini.min-fare:80}") private BigDecimal miniMinFare;

    // Sedan (e.g. Swift Dzire, Honda Amaze)
    @Value("${app.fare.sedan.base:60}") private BigDecimal sedanBase;
    @Value("${app.fare.sedan.per-km:16}") private BigDecimal sedanPerKm;
    @Value("${app.fare.sedan.min-fare:120}") private BigDecimal sedanMinFare;

    // SUV (e.g. Innova, Ertiga)
    @Value("${app.fare.suv.base:90}") private BigDecimal suvBase;
    @Value("${app.fare.suv.per-km:22}") private BigDecimal suvPerKm;
    @Value("${app.fare.suv.min-fare:180}") private BigDecimal suvMinFare;

    @Value("${app.fare.night-surcharge:1.25}") private BigDecimal nightSurcharge;
    @Value("${app.fare.peak-surcharge:1.15}") private BigDecimal peakSurcharge;
    @Value("${app.fare.surge-max:2.0}") private BigDecimal surgeMax;

    // GST rate on taxi services in India
    private static final BigDecimal GST_RATE = new BigDecimal("0.05");

    @Override
    public List<FareEstimateResponse> estimateAllCategories(
            BigDecimal distanceKm, BigDecimal pickupLat, BigDecimal pickupLng) {

        BigDecimal surgeMultiplier = calculateSurgeMultiplier();
        List<FareEstimateResponse> estimates = new ArrayList<>();

        for (VehicleCategory category : VehicleCategory.values()) {
            estimates.add(estimateForCategory(category, distanceKm, surgeMultiplier,
                                               pickupLat, pickupLng));
        }
        return estimates;
    }

    @Override
    public FareEstimateResponse estimateForCategory(
            VehicleCategory category, BigDecimal distanceKm,
            BigDecimal surgeMultiplier, BigDecimal pickupLat, BigDecimal pickupLng) {

        BigDecimal base = getBaseFare(category);
        BigDecimal perKm = getPerKmRate(category);
        BigDecimal minFare = getMinFare(category);

        // Base fare + distance fare
        BigDecimal distanceFare = perKm.multiply(distanceKm).setScale(2, RoundingMode.HALF_UP);
        BigDecimal subTotal = base.add(distanceFare);

        // Apply surge
        BigDecimal totalFare = subTotal.multiply(surgeMultiplier).setScale(2, RoundingMode.HALF_UP);

        // Enforce minimum fare
        totalFare = totalFare.max(minFare);

        // Round to nearest 5 (Indian taxi norm)
        totalFare = roundToNearest5(totalFare);

        int availableDrivers = driverRepository
            .findByIsAvailableTrueAndIsApprovedTrueAndVehicleCategory(category).size();

        // ETA estimate: assume avg speed 25 km/h in Indian city traffic
        int etaMinutes = (int) Math.ceil(distanceKm.doubleValue() / 25.0 * 60);
        // Add pickup time (2-8 min depending on availability)
        int pickupMinutes = availableDrivers > 3 ? 3 : availableDrivers > 0 ? 5 : 8;

        return FareEstimateResponse.builder()
            .category(category)
            .distanceKm(distanceKm.setScale(1, RoundingMode.HALF_UP))
            .baseFare(base)
            .distanceFare(distanceFare)
            .surgeMultiplier(surgeMultiplier)
            .totalFare(totalFare)
            .estimatedMinutes(etaMinutes + pickupMinutes)
            .availableDrivers(availableDrivers)
            .categoryLabel(getCategoryLabel(category))
            .categoryDescription(getCategoryDescription(category))
            .categoryIcon(getCategoryIcon(category))
            .build();
    }

    @Override
    public BigDecimal calculateActualFare(VehicleCategory category, BigDecimal distanceKm,
                                           BigDecimal surgeMultiplier) {
        BigDecimal base = getBaseFare(category);
        BigDecimal perKm = getPerKmRate(category);
        BigDecimal minFare = getMinFare(category);

        BigDecimal totalFare = base.add(perKm.multiply(distanceKm))
                                   .multiply(surgeMultiplier)
                                   .setScale(2, RoundingMode.HALF_UP)
                                   .max(minFare);
        return roundToNearest5(totalFare);
    }

    @Override
    public BigDecimal calculateSurgeMultiplier() {
        LocalTime now = LocalTime.now();

        // Night hours: 10 PM – 6 AM
        if (now.isAfter(LocalTime.of(22, 0)) || now.isBefore(LocalTime.of(6, 0))) {
            return nightSurcharge;
        }
        // Morning peak: 8 – 10 AM
        if (now.isAfter(LocalTime.of(8, 0)) && now.isBefore(LocalTime.of(10, 0))) {
            return peakSurcharge;
        }
        // Evening peak: 5 – 8 PM
        if (now.isAfter(LocalTime.of(17, 0)) && now.isBefore(LocalTime.of(20, 0))) {
            return peakSurcharge;
        }
        return BigDecimal.ONE;
    }

    @Override
    public BigDecimal applyPromoDiscount(BigDecimal fare, String promoType, BigDecimal promoValue,
                                          BigDecimal maxDiscount) {
        if ("PERCENT".equals(promoType)) {
            BigDecimal discount = fare.multiply(promoValue).divide(BigDecimal.valueOf(100),
                                   2, RoundingMode.HALF_UP);
            if (maxDiscount != null) {
                discount = discount.min(maxDiscount);
            }
            return fare.subtract(discount).max(BigDecimal.ZERO);
        } else { // FLAT
            return fare.subtract(promoValue).max(BigDecimal.ZERO);
        }
    }

    private BigDecimal getBaseFare(VehicleCategory category) {
        return switch (category) {
            case MINI  -> miniBase;
            case SEDAN -> sedanBase;
            case SUV   -> suvBase;
        };
    }

    private BigDecimal getPerKmRate(VehicleCategory category) {
        return switch (category) {
            case MINI  -> miniPerKm;
            case SEDAN -> sedanPerKm;
            case SUV   -> suvPerKm;
        };
    }

    private BigDecimal getMinFare(VehicleCategory category) {
        return switch (category) {
            case MINI  -> miniMinFare;
            case SEDAN -> sedanMinFare;
            case SUV   -> suvMinFare;
        };
    }

    private String getCategoryLabel(VehicleCategory category) {
        return switch (category) {
            case MINI  -> "Mini";
            case SEDAN -> "Sedan";
            case SUV   -> "SUV";
        };
    }

    private String getCategoryDescription(VehicleCategory category) {
        return switch (category) {
            case MINI  -> "Affordable · Up to 4 passengers";
            case SEDAN -> "Comfortable · Up to 4 passengers";
            case SUV   -> "Spacious · Up to 6 passengers";
        };
    }

    private String getCategoryIcon(VehicleCategory category) {
        return switch (category) {
            case MINI  -> "🚗";
            case SEDAN -> "🚙";
            case SUV   -> "🚐";
        };
    }

    /**
     * Round fare to nearest ₹5 (standard Indian taxi rounding)
     */
    private BigDecimal roundToNearest5(BigDecimal amount) {
        BigDecimal five = BigDecimal.valueOf(5);
        return amount.divide(five, 0, RoundingMode.HALF_UP).multiply(five);
    }
}
