package com.tourbooking.presentation.tour.dto.request;

import com.tourbooking.domain.departure.DepartureStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.Instant;

public record CreateDepartureRequest(
        Integer tourGuideId,
        @NotNull @Positive Integer capacity,
        @NotNull Instant startAt,
        @NotNull Instant endAt,
        DepartureStatus status
) {}
