package com.taxigo.service;

import com.taxigo.dto.request.PaymentRequest;
import com.taxigo.dto.response.ApiResponse;
import com.taxigo.entity.User;
import org.springframework.data.domain.Pageable;
import java.math.BigDecimal;

public interface PaymentService {
    ApiResponse<?> processPayment(PaymentRequest request, User user);
    ApiResponse<?> generateInvoice(Long bookingId, User user);
    ApiResponse<?> getWalletBalance(User user);
    ApiResponse<?> getWalletTransactions(User user, Pageable pageable);
    ApiResponse<?> addWalletMoney(BigDecimal amount, User user);
}
