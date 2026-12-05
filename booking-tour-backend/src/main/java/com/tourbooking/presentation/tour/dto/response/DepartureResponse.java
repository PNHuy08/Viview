package com.tourbooking.presentation.tour.dto.response;

import java.time.Instant;

import com.tourbooking.domain.departure.TourDeparture;

public record DepartureResponse(Integer id, Integer tourGuideId, Integer capacity, Instant startAt, Instant endAt, String status) {
    public static DepartureResponse from(TourDeparture d) {
        return new DepartureResponse(d.getId(), d.getTourGuideId(), d.getCapacity(), d.getStartAt(), d.getEndAt(), d.getStatus().name());
    }
}
