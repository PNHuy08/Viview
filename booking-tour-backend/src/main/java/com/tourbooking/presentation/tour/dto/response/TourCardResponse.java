package com.tourbooking.presentation.tour.dto.response;

import com.tourbooking.domain.tour.Tour;
import java.math.BigDecimal;

public record TourCardResponse(Integer id, String tourCode, String title, String description,
        BigDecimal price, Integer durationDays, String status, CategoryResponse category, String imageUrl,
        Integer upcomingDeparturesCount, SeasonResponse season, TourPlaceResponse place) {
    public static TourCardResponse from(Tour tour, String imageUrl, Integer upcomingDeparturesCount,
            TourPlaceResponse place) {
        SeasonResponse seasonResp = tour.getSeason() != null ?
                new SeasonResponse(tour.getSeason().getId(), tour.getSeason().getName(),
                        tour.getSeason().getStartMonth(), tour.getSeason().getStartDay(),
                        tour.getSeason().getEndMonth(), tour.getSeason().getEndDay()) : null;

        return new TourCardResponse(tour.getId(), tour.getTourCode(), tour.getTitle(), tour.getDescription(),
                tour.getPrice(), tour.getDurationDays(), tour.getStatus().name(),
                new CategoryResponse(tour.getCategory().getId(), tour.getCategory().getName(),
                        tour.getCategory().getIsActive()),
                imageUrl, upcomingDeparturesCount != null ? upcomingDeparturesCount : 0, seasonResp, place);
    }

    public static TourCardResponse from(Tour tour, String imageUrl, Integer upcomingDeparturesCount) {
        return from(tour, imageUrl, upcomingDeparturesCount, null);
    }

    public static TourCardResponse from(Tour tour, String imageUrl) {
        return from(tour, imageUrl, 0, null);
    }

    public record CategoryResponse(Integer id, String name, Boolean isActive) {}
    public record SeasonResponse(Integer id, String name, Integer startMonth, Integer startDay, Integer endMonth, Integer endDay) {}
}
