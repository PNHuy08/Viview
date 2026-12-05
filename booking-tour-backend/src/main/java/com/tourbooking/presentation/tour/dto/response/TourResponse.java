package com.tourbooking.presentation.tour.dto.response;

import com.tourbooking.domain.tour.Tour;
import com.tourbooking.domain.tour.TourStatus;
import lombok.Builder;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;


@Builder
public record TourResponse(Integer id, String tourCode, String title, String description,
                           BigDecimal price, Integer durationDays, TourStatus status,
                           Integer categoryId, Instant createdAt, Instant updatedAt) {
    public static TourResponse from(Tour tour) {
        return new TourResponse(tour.getId(), tour.getTourCode(), tour.getTitle(),
                tour.getDescription(), tour.getPrice(), tour.getDurationDays(), tour.getStatus(),
                tour.getCategory().getId(), tour.getCreatedAt(), tour.getUpdatedAt());
    }
}
