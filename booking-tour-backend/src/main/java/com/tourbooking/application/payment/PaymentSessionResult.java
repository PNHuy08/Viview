package com.tourbooking.application.payment;

public record PaymentSessionResult(
        String providerPaymentId,   // id của Checkout Session → lưu vào Payment.transactionCode
        String checkoutUrl,          // FE vẽ thành QR
        Long  expiresAt
) {}
