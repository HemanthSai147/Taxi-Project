package com.taxigo.service.impl;

import com.taxigo.dto.request.BookingRequest;
import com.taxigo.dto.response.BookingResponse;
import com.taxigo.dto.response.PageResponse;
import com.taxigo.entity.*;
import com.taxigo.entity.enums.*;
import com.taxigo.exception.BusinessException;
import com.taxigo.exception.ResourceNotFoundException;
import com.taxigo.exception.UnauthorizedException;
import com.taxigo.repository.*;
import com.taxigo.service.BookingService;
import com.taxigo.service.EmailService;
import com.taxigo.service.FareService;
import com.taxigo.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Random;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class BookingServiceImpl implements BookingService {

    private final BookingRepository bookingRepository;
    private final DriverRepository driverRepository;
    private final PromoCodeRepository promoCodeRepository;
    private final FareService fareService;
    private final EmailService emailService;
    private final NotificationService notificationService;

    @Override
    public BookingResponse createBooking(BookingRequest request, User customer) {
        // Calculate distance (Haversine formula for now; Google Maps API called from frontend)
        BigDecimal distanceKm = calculateHaversineDistance(
            request.getPickupLatitude(), request.getPickupLongitude(),
            request.getDropLatitude(), request.getDropLongitude()
        );

        if (distanceKm.compareTo(BigDecimal.valueOf(0.5)) < 0) {
            throw new BusinessException("Pickup and drop locations are too close (minimum 500m)");
        }
        if (distanceKm.compareTo(BigDecimal.valueOf(500)) > 0) {
            throw new BusinessException("Drop location is too far (maximum 500km per booking)");
        }

        BigDecimal surgeMultiplier = fareService.calculateSurgeMultiplier();
        BigDecimal estimatedFare = fareService.calculateActualFare(
            request.getVehicleCategory(), distanceKm, surgeMultiplier);

        // Apply promo code
        BigDecimal promoDiscount = BigDecimal.ZERO;
        if (request.getPromoCode() != null && !request.getPromoCode().isBlank()) {
            promoDiscount = applyPromoCode(request.getPromoCode(), estimatedFare);
            estimatedFare = estimatedFare.subtract(promoDiscount).max(BigDecimal.ZERO);
        }

        // Generate booking reference
        String bookingRef = generateBookingRef();

        // Build booking entity
        Booking booking = Booking.builder()
                .bookingRef(bookingRef)
                .customer(customer)
                .vehicleCategory(request.getVehicleCategory())
                .pickupAddress(request.getPickupAddress())
                .pickupLatitude(request.getPickupLatitude())
                .pickupLongitude(request.getPickupLongitude())
                .dropAddress(request.getDropAddress())
                .dropLatitude(request.getDropLatitude())
                .dropLongitude(request.getDropLongitude())
                .distanceKm(distanceKm)
                .estimatedFare(estimatedFare)
                .surgeMultiplier(surgeMultiplier)
                .paymentMethod(request.getPaymentMethod() != null
                    ? request.getPaymentMethod() : PaymentMethod.CASH)
                .promoCode(request.getPromoCode())
                .promoDiscount(promoDiscount)
                .scheduledAt(request.getScheduledAt())
                .notes(request.getNotes())
                .status(BookingStatus.PENDING)
                .otp(generateOtp())
                .build();

        booking = bookingRepository.save(booking);

        // Send confirmation notification
        notificationService.sendBookingNotification(booking, customer,
            "Booking Confirmed! 🚕",
            "Your ride has been booked. Booking ID: " + bookingRef);

        emailService.sendBookingConfirmationEmail(customer.getEmail(), customer.getName(), booking);

        log.info("Booking created: {} for customer: {}", bookingRef, customer.getEmail());
        return mapToResponse(booking);
    }

    @Override
    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id, User requester) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", id));
        verifyAccess(booking, requester);
        return mapToResponse(booking);
    }

    @Override
    @Transactional(readOnly = true)
    public BookingResponse getBookingByRef(String ref, User requester) {
        Booking booking = bookingRepository.findByBookingRef(ref)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "ref", ref));
        verifyAccess(booking, requester);
        return mapToResponse(booking);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<BookingResponse> getUserBookings(Long userId, Pageable pageable) {
        return PageResponse.of(
            bookingRepository.findByCustomerIdOrderByCreatedAtDesc(userId, pageable)
                             .map(this::mapToResponse)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<BookingResponse> getDriverBookings(Long driverId, Pageable pageable) {
        return PageResponse.of(
            bookingRepository.findByDriverIdOrderByCreatedAtDesc(driverId, pageable)
                             .map(this::mapToResponse)
        );
    }

    @Override
    public BookingResponse cancelBooking(Long id, String reason, User requester) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", id));
        verifyAccess(booking, requester);

        if (!booking.getStatus().equals(BookingStatus.PENDING)
            && !booking.getStatus().equals(BookingStatus.ACCEPTED)) {
            throw new BusinessException("Cannot cancel a ride that is " + booking.getStatus());
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancellationReason(reason);
        booking.setCancelledAt(LocalDateTime.now());
        bookingRepository.save(booking);

        // Notify driver if assigned
        if (booking.getDriver() != null) {
            notificationService.sendBookingNotification(booking, booking.getDriver().getUser(),
                "Ride Cancelled", "Customer has cancelled the ride.");
        }

        log.info("Booking cancelled: {} by: {}", booking.getBookingRef(), requester.getEmail());
        return mapToResponse(booking);
    }

    @Override
    public BookingResponse acceptBooking(Long id, User driverUser) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", id));

        if (!booking.getStatus().equals(BookingStatus.PENDING)) {
            throw new BusinessException("Booking is no longer available");
        }

        Driver driver = driverRepository.findByUserId(driverUser.getId())
                .orElseThrow(() -> new BusinessException("Driver profile not found"));

        if (!driver.getIsApproved() || !driver.getIsAvailable()) {
            throw new BusinessException("Driver is not available");
        }

        booking.setDriver(driver);
        booking.setStatus(BookingStatus.ACCEPTED);
        booking.setAcceptedAt(LocalDateTime.now());
        bookingRepository.save(booking);

        notificationService.sendBookingNotification(booking, booking.getCustomer(),
            "Driver Assigned! 🚕",
            driver.getUser().getName() + " is on the way. " +
            driver.getVehicleNumber() + " · " + driver.getVehicleColor() + " " + driver.getVehicleModel());

        return mapToResponse(booking);
    }

    @Override
    public BookingResponse startRide(Long id, String otp, User driverUser) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", id));

        if (!booking.getStatus().equals(BookingStatus.ACCEPTED)
            && !booking.getStatus().equals(BookingStatus.DRIVER_ARRIVED)) {
            throw new BusinessException("Cannot start ride in current status: " + booking.getStatus());
        }

        if (!booking.getOtp().equals(otp)) {
            throw new BusinessException("Invalid OTP. Please ask the customer for their ride OTP.");
        }

        booking.setStatus(BookingStatus.ONGOING);
        booking.setPickupAt(LocalDateTime.now());
        bookingRepository.save(booking);

        notificationService.sendBookingNotification(booking, booking.getCustomer(),
            "Ride Started! 🛣️", "Your ride has started. Safe journey!");

        return mapToResponse(booking);
    }

    @Override
    public BookingResponse completeRide(Long id, User driverUser) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", id));

        if (!booking.getStatus().equals(BookingStatus.ONGOING)) {
            throw new BusinessException("Ride is not ongoing");
        }

        // Calculate actual fare
        BigDecimal actualFare = fareService.calculateActualFare(
            booking.getVehicleCategory(),
            booking.getDistanceKm(),
            booking.getSurgeMultiplier()
        );
        if (booking.getPromoDiscount() != null) {
            actualFare = actualFare.subtract(booking.getPromoDiscount()).max(BigDecimal.ZERO);
        }

        booking.setStatus(BookingStatus.COMPLETED);
        booking.setActualFare(actualFare);
        booking.setCompletedAt(LocalDateTime.now());
        if (booking.getPaymentMethod() == PaymentMethod.CASH) {
            booking.setPaymentStatus(PaymentStatus.PAID);
        }
        bookingRepository.save(booking);

        // Update driver stats
        Driver driver = booking.getDriver();
        driver.setTotalRides(driver.getTotalRides() + 1);
        driver.setTotalEarnings(driver.getTotalEarnings().add(actualFare));
        driverRepository.save(driver);

        notificationService.sendBookingNotification(booking, booking.getCustomer(),
            "Ride Completed! ⭐",
            "You have arrived. Fare: ₹" + actualFare + ". Please rate your experience.");

        log.info("Booking completed: {} fare: ₹{}", booking.getBookingRef(), actualFare);
        return mapToResponse(booking);
    }

    @Override
    public BookingResponse scheduleBooking(BookingRequest request, User customer) {
        if (request.getScheduledAt() == null) {
            throw new BusinessException("Scheduled time is required for pre-booking");
        }
        if (request.getScheduledAt().isBefore(LocalDateTime.now().plusMinutes(30))) {
            throw new BusinessException("Ride must be scheduled at least 30 minutes in advance");
        }
        return createBooking(request, customer);
    }

    // ---- Helpers ----

    private BigDecimal applyPromoCode(String code, BigDecimal fare) {
        PromoCode promo = promoCodeRepository.findByCodeAndIsActiveTrue(code)
                .orElseThrow(() -> new BusinessException("Invalid or expired promo code: " + code));

        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(promo.getValidFrom()) || now.isAfter(promo.getValidUntil())) {
            throw new BusinessException("Promo code " + code + " is not valid at this time");
        }
        if (promo.getUsageLimit() != null && promo.getUsedCount() >= promo.getUsageLimit()) {
            throw new BusinessException("Promo code " + code + " has reached usage limit");
        }
        if (fare.compareTo(promo.getMinFare()) < 0) {
            throw new BusinessException("Minimum fare of ₹" + promo.getMinFare() +
                " required for promo code " + code);
        }

        promo.setUsedCount(promo.getUsedCount() + 1);
        promoCodeRepository.save(promo);

        return fareService.applyPromoDiscount(fare, promo.getDiscountType(),
            promo.getDiscountValue(), promo.getMaxDiscount());
    }

    /**
     * Haversine formula to calculate straight-line distance between two GPS coordinates.
     * Returns distance in kilometers.
     */
    private BigDecimal calculateHaversineDistance(BigDecimal lat1, BigDecimal lon1,
                                                   BigDecimal lat2, BigDecimal lon2) {
        double R = 6371; // Earth's radius in km
        double dLat = Math.toRadians(lat2.doubleValue() - lat1.doubleValue());
        double dLon = Math.toRadians(lon2.doubleValue() - lon1.doubleValue());
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                 + Math.cos(Math.toRadians(lat1.doubleValue()))
                 * Math.cos(Math.toRadians(lat2.doubleValue()))
                 * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        double distance = R * c;
        // Add 20% for road factor (straight-line to road distance approximation)
        return BigDecimal.valueOf(distance * 1.2).setScale(2, RoundingMode.HALF_UP);
    }

    private String generateBookingRef() {
        String prefix = "TG";
        String timestamp = String.valueOf(System.currentTimeMillis()).substring(6);
        return prefix + timestamp;
    }

    private String generateOtp() {
        return String.format("%04d", new Random().nextInt(10000));
    }

    private void verifyAccess(Booking booking, User user) {
        boolean isCustomer = booking.getCustomer().getId().equals(user.getId());
        boolean isDriver = booking.getDriver() != null
            && booking.getDriver().getUser().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == com.taxigo.entity.enums.Role.ADMIN;

        if (!isCustomer && !isDriver && !isAdmin) {
            throw new UnauthorizedException("You do not have access to this booking");
        }
    }

    private BookingResponse mapToResponse(Booking b) {
        return BookingResponse.builder()
            .id(b.getId())
            .bookingRef(b.getBookingRef())
            .vehicleCategory(b.getVehicleCategory())
            .pickupAddress(b.getPickupAddress())
            .pickupLatitude(b.getPickupLatitude())
            .pickupLongitude(b.getPickupLongitude())
            .dropAddress(b.getDropAddress())
            .dropLatitude(b.getDropLatitude())
            .dropLongitude(b.getDropLongitude())
            .distanceKm(b.getDistanceKm())
            .estimatedFare(b.getEstimatedFare())
            .actualFare(b.getActualFare())
            .surgeMultiplier(b.getSurgeMultiplier())
            .status(b.getStatus())
            .cancellationReason(b.getCancellationReason())
            .paymentMethod(b.getPaymentMethod())
            .paymentStatus(b.getPaymentStatus())
            .otp(b.getStatus() == BookingStatus.ACCEPTED || b.getStatus() == BookingStatus.DRIVER_ARRIVED
                 ? b.getOtp() : null)
            .promoCode(b.getPromoCode())
            .promoDiscount(b.getPromoDiscount())
            .scheduledAt(b.getScheduledAt())
            .acceptedAt(b.getAcceptedAt())
            .pickupAt(b.getPickupAt())
            .completedAt(b.getCompletedAt())
            .cancelledAt(b.getCancelledAt())
            .createdAt(b.getCreatedAt())
            .build();
    }
}
