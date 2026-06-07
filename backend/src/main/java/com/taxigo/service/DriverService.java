package com.taxigo.service;

import com.taxigo.dto.request.DriverRegisterRequest;
import com.taxigo.dto.response.DriverResponse;
import com.taxigo.dto.response.PageResponse;
import com.taxigo.entity.User;
import com.taxigo.entity.enums.DriverApprovalStatus;
import org.springframework.data.domain.Pageable;
import java.math.BigDecimal;

public interface DriverService {
    DriverResponse registerDriver(DriverRegisterRequest request);
    DriverResponse getDriverProfile(User user);
    DriverResponse toggleAvailability(User user);
    DriverResponse updateLocation(BigDecimal lat, BigDecimal lng, User user);
    DriverResponse approveDriver(Long driverId, DriverApprovalStatus status, String reason);
    PageResponse<DriverResponse> getAllDrivers(DriverApprovalStatus status, Pageable pageable);
}
