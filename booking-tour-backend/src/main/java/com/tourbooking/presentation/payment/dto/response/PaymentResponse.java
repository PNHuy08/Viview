package com.tourbooking.presentation.payment.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.tourbooking.domain.payment.Payment;
import java.math.BigDecimal;
import java.time.Instant;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record PaymentResponse(Integer id, Integer billId, BigDecimal amount, String transactionCode, String status,
        String paymentMethod, Instant createdAt, Instant paidAt,String checkoutUrl,Long expiresAt) {
    public static PaymentResponse from(Payment p) {
        return new PaymentResponse(p.getId(), p.getBillId(), p.getAmount(), p.getTransactionCode(),
                p.getStatus().name(), p.getPaymentMethod(), p.getCreatedAt(), p.getPaidAt(),null,null);
    }

    public static PaymentResponse from(Payment p, String checkoutUrl,Long expiresAt) {
        return new PaymentResponse(p.getId(), p.getBillId(), p.getAmount(), p.getTransactionCode(),
                p.getStatus().name(), p.getPaymentMethod(), p.getCreatedAt(), p.getPaidAt(), checkoutUrl,expiresAt);
    }
}
