package com.tourbooking.presentation.manager.dto.response;

import com.tourbooking.domain.departure.AssignmentStatus;
import com.tourbooking.domain.departure.DepartureStatus;

import java.time.Instant;

public record GuideAssignedTourResponse(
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
        Integer checkedInSeats,
        Integer totalBookings,
        DepartureStatus status,
        AssignmentStatus assignmentStatus,
        String rejectionReason,
        Instant respondedAt,
        Instant completedAt
) {}
