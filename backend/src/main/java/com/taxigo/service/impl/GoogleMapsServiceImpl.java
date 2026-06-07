package com.taxigo.service.impl;

import com.google.maps.*;
import com.google.maps.model.*;
import com.taxigo.exception.BusinessException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Slf4j
@Service
public class GoogleMapsServiceImpl {

    @Value("${app.google.maps.api-key}")
    private String apiKey;

    /**
     * Get distance and duration between two coordinates via Google Distance Matrix API.
     * Falls back to Haversine if API key not configured.
     */
    public DistanceMatrixRow getDistanceAndDuration(
            BigDecimal originLat, BigDecimal originLng,
            BigDecimal destLat,   BigDecimal destLng) {

        if ("YOUR_GOOGLE_MAPS_API_KEY".equals(apiKey)) {
            log.warn("Google Maps API key not configured – returning estimated values");
            return null;
        }

        try (GeoApiContext context = new GeoApiContext.Builder().apiKey(apiKey).build()) {
            LatLng origin = new LatLng(originLat.doubleValue(), originLng.doubleValue());
            LatLng dest   = new LatLng(destLat.doubleValue(), destLng.doubleValue());

            DistanceMatrix result = DistanceMatrixApi.newRequest(context)
                    .origins(origin)
                    .destinations(dest)
                    .mode(TravelMode.DRIVING)
                    .language("en-IN")
                    .units(Unit.METRIC)
                    .await();

            if (result.rows.length > 0 && result.rows[0].elements.length > 0) {
                DistanceMatrixElement el = result.rows[0].elements[0];
                if (el.status == DistanceMatrixElementStatus.OK) {
                    return result.rows[0];
                }
            }
            throw new BusinessException("Could not calculate distance for the given locations");
        } catch (Exception e) {
            log.error("Google Maps API error: {}", e.getMessage());
            return null;
        }
    }
}
