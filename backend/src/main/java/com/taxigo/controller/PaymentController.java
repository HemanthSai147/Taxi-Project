package com.taxigo.controller;

import com.taxigo.dto.request.PaymentRequest;
import com.taxigo.dto.response.ApiResponse;
import com.taxigo.entity.User;
import com.taxigo.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.Map;

@Tag(name = "Payments", description = "Payment processing, wallet, invoices")
@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class PaymentController {

    private final PaymentService paymentService;

    @Operation(summary = "Process ride payment (Cash/UPI/Card/Wallet)")
    @PostMapping("/pay")
    public ResponseEntity<ApiResponse<?>> pay(
            @Valid @RequestBody PaymentRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(paymentService.processPayment(request, user));
    }

    @Operation(summary = "Generate ride invoice")
    @GetMapping("/invoice/{bookingId}")
    public ResponseEntity<ApiResponse<?>> invoice(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(paymentService.generateInvoice(bookingId, user));
    }

    @Operation(summary = "Get wallet balance")
    @GetMapping("/wallet/balance")
    public ResponseEntity<ApiResponse<?>> walletBalance(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(paymentService.getWalletBalance(user));
    }

    @Operation(summary = "Get wallet transaction history")
    @GetMapping("/wallet/transactions")
    public ResponseEntity<ApiResponse<?>> walletTransactions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(paymentService.getWalletTransactions(user,
            PageRequest.of(page, size, Sort.by("createdAt").descending())));
    }

    @Operation(summary = "Add money to wallet")
    @PostMapping("/wallet/add")
    public ResponseEntity<ApiResponse<?>> addMoney(
            @RequestBody Map<String, BigDecimal> body,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(paymentService.addWalletMoney(body.get("amount"), user));
    }
}
