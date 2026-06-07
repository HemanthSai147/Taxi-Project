package com.taxigo.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.taxigo.entity.enums.DriverApprovalStatus;
import com.taxigo.entity.enums.VehicleCategory;
import lombok.*;
import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DriverResponse {
    private Long id;
    private UserResponse user;
    private String vehicleNumber;
    private String vehicleMake;
    private String vehicleModel;
    private Integer vehicleYear;
    private String vehicleColor;
    private VehicleCategory vehicleCategory;
    private String vehicleImage;
    private Boolean isAvailable;
    private Boolean isApproved;
    private DriverApprovalStatus approvalStatus;
    private BigDecimal avgRating;
    private Integer ratingCount;
    private Integer totalRides;
    private BigDecimal totalEarnings;
    private BigDecimal currentLatitude;
    private BigDecimal currentLongitude;
}
