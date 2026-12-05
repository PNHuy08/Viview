package com.tourbooking.application.payment;

import com.tourbooking.application.bill.BillService;
import com.tourbooking.application.booking.BookingService;
import com.tourbooking.application.payment.impl.PaymentServiceImpl;
import com.tourbooking.application.tour.TourService;
import com.tourbooking.domain.bill.Bill;
import com.tourbooking.domain.booking.Booking;
import com.tourbooking.domain.booking.BookingStatus;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.payment.Payment;
import com.tourbooking.domain.payment.PaymentStatus;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.infrastructure.persistence.jpa.JpaPaymentRepository;
import com.tourbooking.presentation.booking.dto.response.BookingResponse;
import com.tourbooking.presentation.payment.dto.response.PaymentConfirmationResponse;
import com.tourbooking.presentation.payment.dto.response.PaymentResponse;
import com.tourbooking.presentation.payment.dto.request.CreatePaymentRequest;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentServiceImplTest {
    @Mock JpaPaymentRepository repository;
    @Mock BillService bills;
    @Mock BookingService bookings;
    @Mock TourService tours;
    @Mock PaymentGateway paymentGateway;
    @InjectMocks PaymentServiceImpl service;

    @Test
    void simulatedSuccessMarksPaymentPaidAndBookingConfirmed() {
        Payment payment = new Payment();
        payment.setId(9);
        payment.setBillId(4);
        payment.setAmount(new BigDecimal("500.00"));
        payment.setStatus(PaymentStatus.PENDING);

        Bill bill = new Bill();
        bill.setId(4);
        bill.setBookingId(7);
        bill.setAmount(new BigDecimal("500.00"));

        Booking booking = new Booking();
        booking.setId(7);
        booking.setUserId(42);
        booking.setDepartureId(3);
        booking.setStatus(BookingStatus.PENDING_PAYMENT);
        BookingResponse confirmed = new BookingResponse(7, 42, 3, Instant.now(), 1, 2,
                new BigDecimal("500.00"), "CONFIRMED");

        TourDeparture departure = new TourDeparture();
        departure.setId(3);
        departure.setTourId(11);
        departure.setCapacity(20);
        departure.setStatus(DepartureStatus.OPEN);
        Tour tour = new Tour();
        tour.setId(11);
        tour.setTourCode("T-11");
        tour.setTitle("Demo tour");

        when(repository.findById(9)).thenReturn(Optional.of(payment));
        when(bills.getById(4)).thenReturn(bill);
        when(bookings.getOwned(7, 42)).thenReturn(booking);
        when(bookings.confirm(7, 42)).thenReturn(confirmed);
        when(tours.getOpenDeparture(3)).thenReturn(departure);
        when(tours.getCustomerTour(11)).thenReturn(tour);
        when(repository.save(any(Payment.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        PaymentConfirmationResponse result = service.simulateSuccess(42, 9);

        assertEquals("PAID", result.payment().status());
        assertEquals("MOCK", result.payment().paymentMethod());
        assertEquals("CONFIRMED", result.booking().status());
        verify(repository).save(payment);
    }

    @Test
    void createsPendingMockPaymentFromBillAmount() {
        Booking booking = new Booking();
        booking.setId(7);
        booking.setStatus(BookingStatus.PENDING_PAYMENT);
        Bill bill = new Bill();
        bill.setId(4);
        bill.setBookingId(7);
        bill.setAmount(new BigDecimal("500.00"));
        when(bookings.getOwned(7, 42)).thenReturn(booking);
        when(bills.getByBooking(7)).thenReturn(bill);
        when(paymentGateway.createPayment(
                eq(new BigDecimal("500.00")),
                eq("vnd"),
                anyInt(),
                eq(booking.getId())
        )).thenReturn(
                new PaymentSessionResult(
                        "cs_test_123",
                        "https://checkout.stripe.test/session",
                        System.currentTimeMillis() / 1000 + 3600
                )
        );
        when(repository.save(any(Payment.class))).thenAnswer(invocation -> {
            Payment payment = invocation.getArgument(0);
            payment.setId(10);
            return payment;
        });

        Payment result = toPayment(service.create(42, new CreatePaymentRequest(7, null)));

        assertEquals(PaymentStatus.PENDING, result.getStatus());
        assertEquals("STRIPE", result.getPaymentMethod());
        assertEquals(new BigDecimal("500.00"), result.getAmount());
    }

    @Test
    void rejectsRepeatedPaymentAttempt() {
        Payment payment = new Payment();
        payment.setId(9);
        payment.setBillId(4);
        payment.setStatus(PaymentStatus.PAID);
        Bill bill = new Bill();
        bill.setBookingId(7);
        Booking booking = new Booking();
        booking.setId(7);
        when(repository.findById(9)).thenReturn(Optional.of(payment));
        when(bills.getById(4)).thenReturn(bill);
        when(bookings.getOwned(7, 42)).thenReturn(booking);

        assertThrows(BusinessConflictException.class, () -> service.simulateSuccess(42, 9));
        verify(repository, never()).save(any());
    }

    @Test
    void refundsPaymentWhenAuthenticatedUserOwnsBooking() {
        Payment payment = new Payment();
        payment.setId(9);
        payment.setBillId(4);
        payment.setAmount(new BigDecimal("500.00"));
        payment.setTransactionCode("txn-9");
        payment.setStatus(PaymentStatus.PAID);

        Bill bill = new Bill();
        bill.setId(4);
        bill.setBookingId(7);

        Booking booking = new Booking();
        booking.setId(7);
        booking.setUserId(42);

        when(repository.findById(9)).thenReturn(Optional.of(payment));
        when(bills.getById(4)).thenReturn(bill);
        when(bookings.getOwned(7, 42)).thenReturn(booking);
        when(repository.save(payment)).thenReturn(payment);

        service.refund(9, 42);

        verify(bookings).getOwned(7, 42);
        verify(paymentGateway).refund("txn-9");
        verify(repository).save(payment);
        assertEquals(PaymentStatus.REFUNDED, payment.getStatus());
    }

    @Test
    void rejectsRefundWhenAuthenticatedUserDoesNotOwnBooking() {
        Payment payment = new Payment();
        payment.setId(9);
        payment.setBillId(4);
        payment.setAmount(new BigDecimal("500.00"));
        payment.setStatus(PaymentStatus.PAID);

        Bill bill = new Bill();
        bill.setId(4);
        bill.setBookingId(7);

        when(repository.findById(9)).thenReturn(Optional.of(payment));
        when(bills.getById(4)).thenReturn(bill);
        when(bookings.getOwned(7, 99)).thenThrow(new ResourceNotFoundException("Booking not found"));

        assertThrows(ResourceNotFoundException.class, () -> service.refund(9, 99));

        verify(bookings).getOwned(7, 99);
        verifyNoInteractions(paymentGateway);
        verify(repository, never()).save(any());
    }

    private Payment toPayment(PaymentResponse response) {
        Payment payment = new Payment();
        payment.setId(response.id());
        payment.setBillId(response.billId());
        payment.setAmount(response.amount());
        payment.setStatus(PaymentStatus.valueOf(response.status()));
        payment.setPaymentMethod(response.paymentMethod());
        return payment;
    }
}
