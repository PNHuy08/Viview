package com.tourbooking.domain.payment;

public record PaymentEvent(
        PaymentEventType type,
        String providerPaymentId     // = session id của Stripe, khớp với Payment.transactionCode
) {}