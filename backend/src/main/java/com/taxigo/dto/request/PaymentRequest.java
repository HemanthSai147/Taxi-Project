package com.taxigo.dto.request;

import com.taxigo.entity.enums.PaymentMethod;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaymentRequest {
    @NotNull
    private Long bookingId;
    @NotNull
    private PaymentMethod method;
    private String upiId;
    private String cardNumber;
    private String cardExpiry;
    private String cardCvv;
}
