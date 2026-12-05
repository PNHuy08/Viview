package com.tourbooking.presentation.booking.dto.response;

import com.tourbooking.domain.booking.Booking;
import java.math.BigDecimal;
import java.time.Instant;

public record BookingResponse(Integer id, Integer userId, Integer departureId, Instant bookedAt, Integer childQuantity,
        Integer ticketQuantity, BigDecimal totalPrice, String status) {
    public static BookingResponse from(Booking b, Integer departureId) {
        return new BookingResponse(b.getId(), b.getUserId(), departureId, b.getBookedAt(), b.getChildQuantity(),
                b.getTicketQuantity(), b.getTotalPrice(), b.getStatus().name());
    }
}
