package com.tourbooking.presentation.manager.dto.response;

import com.tourbooking.domain.departure.DepartureStatus;

import java.time.Instant;

public record ManagerTourDepartureOptionResponse(
        Integer departureId,
        String departureCode,
        Integer tourId,
        String tourCode,
        String tourTitle,
        Instant startAt,
        Instant endAt,
        DepartureStatus status,
        Integer currentGuideId,
        String currentGuideName
) {}
