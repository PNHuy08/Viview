package com.tourbooking.application.payment;

import com.tourbooking.domain.payment.PaymentStatus;
import com.tourbooking.presentation.payment.dto.request.CreatePaymentRequest;
import com.tourbooking.presentation.payment.dto.response.*;
import org.springframework.data.domain.Page;

public interface PaymentService {
    PaymentResponse create(Integer userId, CreatePaymentRequest request);

    void handlePaymentSucceeded(String providerPaymentId);
    void handlePaymentFailed(String providerPaymentId);
    RefundResponse refund(Integer paymentId, Integer userId);
    RefundResponse refund(Integer paymentId);
//    void refundIfEligible(Integer bookingId);
    void refundByBooking(Integer bookingId, Integer userId);
    PaymentConfirmationResponse simulateSuccess(Integer userId, Integer paymentId);
    Page<PaymentAdminRowResponse> getPayments(PaymentStatus status, String method, int page, int size);
     void handlePaymentExpired(String sessionId);
    BalanceResponse getStripeBalance();
    PaymentCountResponse countPayments();
    long countPending();
}
