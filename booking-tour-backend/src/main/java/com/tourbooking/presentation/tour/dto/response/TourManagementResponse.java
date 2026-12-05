package com.tourbooking.presentation.tour.dto.response;

import com.tourbooking.domain.tour.Tour;
import java.math.BigDecimal;

public record TourManagementResponse(Integer id, String tourCode, String title, String description,
        BigDecimal price, Integer durationDays, String status, CategoryResponse category, SeasonResponse season,
        TourPlaceResponse place) {
    public static TourManagementResponse from(Tour tour, TourPlaceResponse place) {
        SeasonResponse seasonResp = tour.getSeason() != null ?
                new SeasonResponse(tour.getSeason().getId(), tour.getSeason().getName(),
                        tour.getSeason().getStartMonth(), tour.getSeason().getStartDay(),
                        tour.getSeason().getEndMonth(), tour.getSeason().getEndDay()) : null;

        return new TourManagementResponse(tour.getId(), tour.getTourCode(), tour.getTitle(), tour.getDescription(),
                tour.getPrice(), tour.getDurationDays(), tour.getStatus().name(),
                new CategoryResponse(tour.getCategory().getId(), tour.getCategory().getName(),
                        tour.getCategory().getIsActive()),
                seasonResp, place);
    }

    public record CategoryResponse(Integer id, String name, Boolean isActive) {}
    public record SeasonResponse(Integer id, String name, Integer startMonth, Integer startDay, Integer endMonth, Integer endDay) {}
}
