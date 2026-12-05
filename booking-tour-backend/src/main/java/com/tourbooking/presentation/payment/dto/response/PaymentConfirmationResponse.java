package com.tourbooking.presentation.payment.dto.response;

import com.tourbooking.domain.bill.Bill;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.presentation.booking.dto.response.BookingResponse;
import java.math.BigDecimal;
import java.time.Instant;

public record PaymentConfirmationResponse(BookingResponse booking, TourInfo tour, DepartureInfo departure,
        BillInfo bill, PaymentResponse payment) {
    public static PaymentConfirmationResponse from(BookingResponse booking, Tour tour, TourDeparture departure,
            Bill bill, PaymentResponse payment) {
        return new PaymentConfirmationResponse(booking,
                new TourInfo(tour.getId(), tour.getTourCode(), tour.getTitle()),
                new DepartureInfo(departure.getId(), departure.getStartAt(), departure.getEndAt(),
                        departure.getCapacity(), departure.getStatus().name()),
                new BillInfo(bill.getId(), bill.getBookingId(), bill.getAmount(), bill.getCreatedAt()), payment);
    }

    public record TourInfo(Integer id, String tourCode, String title) {}
    public record DepartureInfo(Integer id, Instant startAt, Instant endAt, Integer capacity, String status) {}
    public record BillInfo(Integer id, Integer bookingId, BigDecimal amount, Instant createdAt) {}
}
