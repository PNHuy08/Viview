package com.tourbooking.application.payment.impl;

import com.tourbooking.application.bill.BillService;
import com.tourbooking.application.booking.BookingService;
import com.tourbooking.application.payment.PaymentGateway;
import com.tourbooking.application.payment.PaymentService;
import com.tourbooking.application.payment.PaymentSessionResult;
import com.tourbooking.application.tour.TourService;
import com.tourbooking.domain.bill.Bill;
import com.tourbooking.domain.booking.Booking;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.domain.payment.*;
import com.tourbooking.infrastructure.persistence.jpa.JpaPaymentRepository;
import com.tourbooking.presentation.booking.dto.response.BookingResponse;
import com.tourbooking.presentation.payment.dto.request.CreatePaymentRequest;
import com.tourbooking.presentation.payment.dto.response.*;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import com.tourbooking.shared.exception.BusinessConflictException;
import lombok.RequiredArgsConstructor;
import org.jspecify.annotations.NonNull;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;

@Service
//@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {
    private static final int MAX_PAGE_SIZE = 100;
    private final BillService bills;
    private final @Lazy BookingService bookings;
    private final TourService tours;
    private final PaymentGateway paymentGateway;

    private final JpaPaymentRepository paymentRepository;

    public PaymentServiceImpl(
            BillService bills,
            @Lazy BookingService bookings,
            TourService tours,
            PaymentGateway paymentGateway,
            JpaPaymentRepository paymentRepository
    ) {
        this.bills = bills;
        this.bookings = bookings;
        this.tours = tours;
        this.paymentGateway = paymentGateway;
        this.paymentRepository = paymentRepository;
    }

    @Transactional
    public PaymentResponse create(Integer uid, CreatePaymentRequest r) {
        Booking b = bookings.getOwned(r.bookingId(), uid);
        if (b.getStatus() != com.tourbooking.domain.booking.BookingStatus.PENDING_PAYMENT)
            throw new BusinessConflictException("BOOKING_STATE_CONFLICT", "Booking không ở trạng thái chờ thanh toán");
        Bill bill = bills.getByBooking(b.getId());
        Payment p = new Payment();
        p.setBillId(bill.getId());
        p.setAmount(bill.getAmount());
        p.setTransactionCode(null);
        p.setStatus(PaymentStatus.PENDING);
        p.setPaymentMethod("STRIPE");
        p.setCreatedAt(Instant.now());
        Payment saved = paymentRepository.save(p);
        PaymentSessionResult session = this.paymentGateway.createPayment(saved.getAmount(),"vnd",saved.getId(),b.getId());
        saved.setTransactionCode(session.providerPaymentId());
        return PaymentResponse.from(saved, session.checkoutUrl(),session.expiresAt());
    }

    @Override
    @Transactional
    public void handlePaymentSucceeded(String providerPaymentId) {
        Payment payment = this.paymentRepository.findByTransactionCode(providerPaymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch thanh toán"));
        try {
            payment.markPaid("STRIPE");
        } catch (IllegalStateException exception) {
            System.out.println("Ignore duplicate/late failed event for payment "+payment.getId()+": "+exception.getMessage());
            return;
        }

        Bill bill = this.bills.getById(payment.getBillId());
        bookings.confirmBySystem(bill.getBookingId());
    }

    @Override
    @Transactional
    public void handlePaymentFailed(String providerPaymentId) {
        Payment payment = paymentRepository.findByTransactionCode(providerPaymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch thanh toán"));

        try {
            payment.markFailed();
        } catch (IllegalStateException exception) {
            System.out.println("Ignore duplicate/late failed event for payment "+payment.getId()+": "+exception.getMessage());
            return;
        }
        paymentRepository.save(payment);
    }

    @Override
    @Transactional
    public RefundResponse refund(Integer paymentId, Integer userId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch thanh toán"));
        Bill bill = bills.getById(payment.getBillId());
        bookings.getOwned(bill.getBookingId(), userId);

        return getRefundResponse(payment);
    }
    @Override
    @Transactional
    public RefundResponse refund(Integer paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch thanh toán"));
        return getRefundResponse(payment);
    }

    @NonNull
    private RefundResponse getRefundResponse(Payment payment) {
        if (payment.getStatus() != PaymentStatus.PAID) {
            throw new BusinessConflictException("PAYMENT_NOT_REFUNDABLE",
                    "Giao dịch không thể hoàn tiền ở trạng thái: " + payment.getStatus());
        }

        BigDecimal refundAmount = payment.getAmount();
        System.out.println(">>>REFUND: "+refundAmount);
        Long stripeAmount = refundAmount.longValueExact();
        paymentGateway.refund(payment.getTransactionCode());

        payment.setStatus(PaymentStatus.REFUNDED);
        paymentRepository.save(payment);

        return RefundResponse.from(payment, refundAmount);
    }



    @Override
    @Transactional
    public void refundByBooking(Integer bookingId, Integer userId) {
        Integer billId = bills.findBillIdByBookingId(bookingId);
        if (billId == null) return;

        Payment payment = paymentRepository.findByBillId(billId).orElse(null);
        if (payment == null || payment.getStatus() != PaymentStatus.PAID) return;

        refund(payment.getId(), userId);
    }
    @Transactional
    public PaymentConfirmationResponse simulateSuccess(Integer uid, Integer paymentId) {
        Payment p = paymentRepository.findById(paymentId).orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch thanh toán"));
        Bill bill = bills.getById(p.getBillId());
        Booking b = bookings.getOwned(bill.getBookingId(), uid);
        try {
            p.markPaid("MOCK");
        } catch (IllegalStateException exception) {
            throw new BusinessConflictException("PAYMENT_STATE_CONFLICT", exception.getMessage());
        }
        paymentRepository.save(p);
        BookingResponse confirmedBooking = bookings.confirm(b.getId(), uid);
        TourDeparture departure = tours.getOpenDeparture(b.getDepartureId());
        Tour tour = tours.getCustomerTour(departure.getTourId());
        return PaymentConfirmationResponse.from(confirmedBooking, tour, departure, bill, PaymentResponse.from(p));
    }


    @Override
    @Transactional(readOnly = true)
    public Page<PaymentAdminRowResponse> getPayments(PaymentStatus status, String method, int page, int size) {
        String normalizedMethod = (method == null || method.isBlank()) ? null : method.trim();

        Pageable pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), MAX_PAGE_SIZE));
        return paymentRepository.getPayments(status, normalizedMethod, pageable);
    }

    @Transactional
    public void handlePaymentExpired(String sessionId) {
        Payment payment = paymentRepository.findByTransactionCode(sessionId)
                .orElse(null);
        if (payment == null) return;
        if (payment.getStatus() != PaymentStatus.PENDING) return;
        payment.setStatus(PaymentStatus.EXPIRED);
    }

    public BalanceResponse getStripeBalance() {
        return paymentGateway.getBalance("usd");
    }


    @Transactional(readOnly = true)
    public PaymentCountResponse countPayments() {
        return new PaymentCountResponse(
                paymentRepository.countByStatus(PaymentStatus.PAID),
                paymentRepository.count());
    }

    @Override
    @Transactional(readOnly = true)
    public long countPending() {
        return paymentRepository.countByStatus(PaymentStatus.PENDING);
    }
}
