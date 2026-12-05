package com.tourbooking.presentation.tour.dto.response;

import com.tourbooking.domain.tour.Tour;
import java.math.BigDecimal;

public record TourSummaryResponse(Integer id, String tourCode, String title, String description, BigDecimal price,
        Integer durationDays, String category) {
    public static TourSummaryResponse from(Tour t) {
        return new TourSummaryResponse(t.getId(), t.getTourCode(), t.getTitle(), t.getDescription(), t.getPrice(),
                t.getDurationDays(), t.getCategory().getName());
    }
}
