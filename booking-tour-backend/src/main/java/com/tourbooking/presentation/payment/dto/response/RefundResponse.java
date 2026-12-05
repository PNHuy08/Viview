package com.tourbooking.presentation.payment.dto.response;

import com.tourbooking.domain.payment.Payment;

import java.math.BigDecimal;
import java.time.Instant;

public record RefundResponse(
        Integer paymentId,
        String status,
        BigDecimal refundAmount,
        Instant requestedAt
) {
    public static RefundResponse from(Payment payment, BigDecimal refundAmount) {
        return new RefundResponse(
                payment.getId(),
                payment.getStatus().name(),
                refundAmount,
                Instant.now()
        );
    }
}