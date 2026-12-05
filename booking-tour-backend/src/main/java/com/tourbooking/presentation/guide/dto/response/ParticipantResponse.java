package com.tourbooking.presentation.guide.dto.response;

import java.time.Instant;

public record ParticipantResponse(
        Integer bookingId,
        Integer customerId,
        String customerName,
        String customerPhone,
        String customerEmail,
        Integer ticketQuantity,
        Integer childQuantity,
        Integer totalSeats,
        Boolean isCheckedIn,
        Instant checkedInAt,
        String checkinNote,
        String bookingStatus) {
}