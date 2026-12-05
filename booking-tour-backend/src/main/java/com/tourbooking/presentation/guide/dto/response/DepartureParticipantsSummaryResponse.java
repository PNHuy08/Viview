package com.tourbooking.presentation.guide.dto.response;

import java.util.List;

public record DepartureParticipantsSummaryResponse(
        Integer departureId,
        Integer totalBookings,
        Integer totalSeatsReserved,
        Integer totalCheckedInSeats,
        List<ParticipantResponse> participants) {
}