package com.tourbooking.application.payment;

import com.tourbooking.domain.payment.PaymentEvent;
import com.tourbooking.presentation.payment.dto.response.BalanceResponse;

import java.math.BigDecimal;

public interface PaymentGateway {
    PaymentSessionResult createPayment(BigDecimal amount, String currency, Integer paymentId,Integer bookingId);
    PaymentEvent parseWebhook(String payload, String signatureHeader);
    void refund(String paymentIntentOrSessionId);
    BalanceResponse getBalance(String currency);

}
