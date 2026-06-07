package com.taxigo.service.impl;

import com.taxigo.dto.request.PaymentRequest;
import com.taxigo.dto.response.ApiResponse;
import com.taxigo.entity.*;
import com.taxigo.entity.enums.*;
import com.taxigo.exception.BusinessException;
import com.taxigo.exception.ResourceNotFoundException;
import com.taxigo.repository.*;
import com.taxigo.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class PaymentServiceImpl implements PaymentService {

    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final WalletTransactionRepository walletTxRepository;
    private final UserRepository userRepository;

    @Override
    public ApiResponse<?> processPayment(PaymentRequest request, User user) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", request.getBookingId()));

        if (!booking.getCustomer().getId().equals(user.getId()))
            throw new BusinessException("Not authorized for this booking");
        if (booking.getStatus() != BookingStatus.COMPLETED)
            throw new BusinessException("Ride must be completed before payment");
        if (booking.getPaymentStatus() == PaymentStatus.PAID)
            throw new BusinessException("Payment already processed");

        BigDecimal amount = booking.getActualFare();
        BigDecimal gst = amount.multiply(new BigDecimal("0.05"));
        BigDecimal total = amount.add(gst);

        // Wallet payment – deduct from balance
        if (request.getMethod() == PaymentMethod.WALLET) {
            if (user.getWalletBalance().compareTo(total) < 0)
                throw new BusinessException("Insufficient wallet balance. Available: ₹" + user.getWalletBalance());
            deductWallet(user, total, booking.getId(), "Ride payment – " + booking.getBookingRef());
        }

        Payment payment = Payment.builder()
                .booking(booking)
                .transactionRef("TXN" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase())
                .amount(amount).gstAmount(gst).totalAmount(total)
                .method(request.getMethod()).status(PaymentStatus.SUCCESS)
                .upiId(request.getUpiId())
                .cardLast4(request.getCardNumber() != null && request.getCardNumber().length() >= 4
                    ? request.getCardNumber().substring(request.getCardNumber().length() - 4) : null)
                .paidAt(LocalDateTime.now()).build();
        payment = paymentRepository.save(payment);

        booking.setPaymentStatus(PaymentStatus.PAID);
        booking.setPaymentMethod(request.getMethod());
        bookingRepository.save(booking);

        log.info("Payment processed: {} ₹{} via {}", payment.getTransactionRef(), total, request.getMethod());
        return ApiResponse.success(payment, "Payment successful! Transaction ID: " + payment.getTransactionRef());
    }

    @Override
    public ApiResponse<?> generateInvoice(Long bookingId, User user) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", bookingId));
        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new BusinessException("No payment found for this booking"));

        var invoice = java.util.Map.of(
            "invoiceNumber", "INV-" + booking.getBookingRef(),
            "bookingRef", booking.getBookingRef(),
            "customerName", booking.getCustomer().getName(),
            "pickup", booking.getPickupAddress(),
            "drop", booking.getDropAddress(),
            "distanceKm", booking.getDistanceKm(),
            "fare", payment.getAmount(),
            "gst", payment.getGstAmount(),
            "total", payment.getTotalAmount(),
            "paymentMethod", payment.getMethod(),
            "transactionRef", payment.getTransactionRef(),
            "paidAt", payment.getPaidAt()
        );
        return ApiResponse.success(invoice, "Invoice generated");
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<?> getWalletBalance(User user) {
        return ApiResponse.success(java.util.Map.of("balance", user.getWalletBalance()), "Wallet balance");
    }

    @Override
    @Transactional(readOnly = true)
    public ApiResponse<?> getWalletTransactions(User user, Pageable pageable) {
        return ApiResponse.success(walletTxRepository.findByUserIdOrderByCreatedAtDesc(user.getId(), pageable));
    }

    @Override
    public ApiResponse<?> addWalletMoney(BigDecimal amount, User user) {
        if (amount.compareTo(BigDecimal.valueOf(10)) < 0)
            throw new BusinessException("Minimum top-up amount is ₹10");
        if (amount.compareTo(BigDecimal.valueOf(10000)) > 0)
            throw new BusinessException("Maximum single top-up is ₹10,000");

        BigDecimal before = user.getWalletBalance();
        user.setWalletBalance(before.add(amount));
        userRepository.save(user);

        WalletTransaction tx = WalletTransaction.builder()
                .user(user).type(TransactionType.CREDIT).amount(amount)
                .balanceBefore(before).balanceAfter(user.getWalletBalance())
                .description("Wallet top-up").build();
        walletTxRepository.save(tx);

        return ApiResponse.success(java.util.Map.of("newBalance", user.getWalletBalance()),
            "₹" + amount + " added to wallet");
    }

    private void deductWallet(User user, BigDecimal amount, Long bookingId, String desc) {
        BigDecimal before = user.getWalletBalance();
        user.setWalletBalance(before.subtract(amount));
        userRepository.save(user);

        WalletTransaction tx = WalletTransaction.builder()
                .user(user).bookingId(bookingId).type(TransactionType.DEBIT).amount(amount)
                .balanceBefore(before).balanceAfter(user.getWalletBalance())
                .description(desc).build();
        walletTxRepository.save(tx);
    }
}
