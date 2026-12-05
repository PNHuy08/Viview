package com.tourbooking.presentation.tour.dto.request;

import com.tourbooking.domain.tour.TourStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateTourStatusRequest(@NotNull TourStatus status) {
}
