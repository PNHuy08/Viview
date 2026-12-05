package com.tourbooking.presentation.payment.dto.response;

import com.tourbooking.domain.payment.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;

public record PaymentAdminRowResponse(
        Integer paymentId,
        String transactionCode,
        Integer bookingId,
        String customerName,
        String tourName,
        BigDecimal amount,
        String method,
        PaymentStatus status,
        Instant createdAt
) {}