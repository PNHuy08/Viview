package com.tourbooking.presentation.guide.dto.response;

import com.tourbooking.domain.departure.AssignmentStatus;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.tour.Tour;

import java.time.Instant;

public record GuideDepartureResponse(
        Integer departureId,
        String departureCode,
        Integer tourId,
        String tourCode,
        String tourTitle,
        Integer durationDays,
        Instant startAt,
        Instant endAt,
        Integer capacity,
        Integer bookedSeats,
        DepartureStatus status,
        AssignmentStatus assignmentStatus,
        String rejectionReason,
        Instant completedAt) {
    public static GuideDepartureResponse from(TourDeparture departure, Tour tour, int bookedSeats) {
        String code = String.format("DEP-%d-%03d", departure.getTourId(), departure.getId());

        return new GuideDepartureResponse(
                departure.getId(),
                code,
                departure.getTourId(),
                tour != null ? tour.getTourCode() : "",
                tour != null ? tour.getTitle() : "Tour #" + departure.getTourId(),
                tour != null ? tour.getDurationDays() : 1,
                departure.getStartAt(),
                departure.getEndAt(),
                departure.getCapacity(),
                bookedSeats,
                departure.getStatus(),
                departure.getAssignmentStatus() != null ? departure.getAssignmentStatus() : AssignmentStatus.ACCEPTED,
                departure.getRejectionReason(),
                departure.getStatus() == DepartureStatus.COMPLETED ? departure.getUpdatedAt() : null);
    }
}