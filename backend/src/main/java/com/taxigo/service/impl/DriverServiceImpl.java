package com.taxigo.service.impl;

import com.taxigo.dto.request.DriverRegisterRequest;
import com.taxigo.dto.response.DriverResponse;
import com.taxigo.dto.response.PageResponse;
import com.taxigo.dto.response.UserResponse;
import com.taxigo.entity.Driver;
import com.taxigo.entity.User;
import com.taxigo.entity.enums.DriverApprovalStatus;
import com.taxigo.entity.enums.Language;
import com.taxigo.entity.enums.Role;
import com.taxigo.exception.BusinessException;
import com.taxigo.exception.DuplicateResourceException;
import com.taxigo.exception.ResourceNotFoundException;
import com.taxigo.repository.DriverRepository;
import com.taxigo.repository.UserRepository;
import com.taxigo.service.DriverService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class DriverServiceImpl implements DriverService {

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public DriverResponse registerDriver(DriverRegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail()))
            throw new DuplicateResourceException("Email already registered");
        if (userRepository.existsByPhone(request.getPhone()))
            throw new DuplicateResourceException("Phone already registered");
        if (driverRepository.findByVehicleNumber(request.getVehicleNumber()).isPresent())
            throw new DuplicateResourceException("Vehicle already registered: " + request.getVehicleNumber());
        if (driverRepository.findByLicenseNumber(request.getLicenseNumber()).isPresent())
            throw new DuplicateResourceException("License already registered: " + request.getLicenseNumber());

        User user = User.builder()
                .name(request.getName()).email(request.getEmail().toLowerCase())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.DRIVER).language(Language.EN).isActive(true).build();
        user = userRepository.save(user);

        Driver driver = Driver.builder()
                .user(user).licenseNumber(request.getLicenseNumber())
                .licenseExpiry(request.getLicenseExpiry()).aadharNumber(request.getAadharNumber())
                .vehicleNumber(request.getVehicleNumber().toUpperCase())
                .vehicleMake(request.getVehicleMake()).vehicleModel(request.getVehicleModel())
                .vehicleYear(request.getVehicleYear()).vehicleColor(request.getVehicleColor())
                .vehicleCategory(request.getVehicleCategory())
                .approvalStatus(DriverApprovalStatus.PENDING).isApproved(false).isAvailable(false).build();
        driver = driverRepository.save(driver);

        log.info("Driver registered: {} (pending approval)", user.getEmail());
        return mapToResponse(driver);
    }

    @Override
    @Transactional(readOnly = true)
    public DriverResponse getDriverProfile(User user) {
        Driver driver = driverRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found"));
        return mapToResponse(driver);
    }

    @Override
    public DriverResponse toggleAvailability(User user) {
        Driver driver = driverRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found"));
        if (!driver.getIsApproved())
            throw new BusinessException("Your account is pending approval");
        driver.setIsAvailable(!driver.getIsAvailable());
        return mapToResponse(driverRepository.save(driver));
    }

    @Override
    public DriverResponse updateLocation(BigDecimal lat, BigDecimal lng, User user) {
        Driver driver = driverRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found"));
        driver.setCurrentLatitude(lat);
        driver.setCurrentLongitude(lng);
        return mapToResponse(driverRepository.save(driver));
    }

    @Override
    public DriverResponse approveDriver(Long driverId, DriverApprovalStatus status, String reason) {
        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver", "id", driverId));
        driver.setApprovalStatus(status);
        driver.setIsApproved(status == DriverApprovalStatus.APPROVED);
        if (status == DriverApprovalStatus.REJECTED) driver.setRejectionReason(reason);
        return mapToResponse(driverRepository.save(driver));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<DriverResponse> getAllDrivers(DriverApprovalStatus status, Pageable pageable) {
        if (status != null)
            return PageResponse.of(driverRepository.findByApprovalStatus(status, pageable).map(this::mapToResponse));
        return PageResponse.of(driverRepository.findAll(pageable).map(this::mapToResponse));
    }

    public DriverResponse mapToResponse(Driver d) {
        UserResponse ur = UserResponse.builder()
            .id(d.getUser().getId()).name(d.getUser().getName())
            .email(d.getUser().getEmail()).phone(d.getUser().getPhone())
            .profileImage(d.getUser().getProfileImage()).build();
        return DriverResponse.builder()
            .id(d.getId()).user(ur).vehicleNumber(d.getVehicleNumber())
            .vehicleMake(d.getVehicleMake()).vehicleModel(d.getVehicleModel())
            .vehicleYear(d.getVehicleYear()).vehicleColor(d.getVehicleColor())
            .vehicleCategory(d.getVehicleCategory()).vehicleImage(d.getVehicleImage())
            .isAvailable(d.getIsAvailable()).isApproved(d.getIsApproved())
            .approvalStatus(d.getApprovalStatus()).avgRating(d.getAvgRating())
            .ratingCount(d.getRatingCount()).totalRides(d.getTotalRides())
            .totalEarnings(d.getTotalEarnings())
            .currentLatitude(d.getCurrentLatitude()).currentLongitude(d.getCurrentLongitude()).build();
    }
}
