package com.tourbooking.presentation.tour.dto.response;

import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.tour.*;
import java.math.BigDecimal;
import java.util.*;

public record TourDetailResponse(Integer id, String tourCode, String title, String description,
        BigDecimal price, Integer durationDays, String status, CategoryResponse category,
        List<ImageResponse> images, List<PlaceResponse> itinerary, List<DepartureResponse> departures,
        SeasonResponse season, TourPlaceResponse place) {
    public static TourDetailResponse from(Tour tour, List<TourImage> images, List<TourDetail> details,
            List<TourDeparture> departures) {
        SeasonResponse seasonResp = tour.getSeason() != null ?
                new SeasonResponse(tour.getSeason().getId(), tour.getSeason().getName(),
                        tour.getSeason().getStartMonth(), tour.getSeason().getStartDay(),
                        tour.getSeason().getEndMonth(), tour.getSeason().getEndDay()) : null;

        TourPlaceResponse mainPlace = details.stream()
                .filter(detail -> Integer.valueOf(1).equals(detail.getDisplayOrder()))
                .findFirst()
                .map(detail -> TourPlaceResponse.from(detail.getPlace()))
                .orElse(null);

        return new TourDetailResponse(tour.getId(), tour.getTourCode(), tour.getTitle(), tour.getDescription(),
                tour.getPrice(), tour.getDurationDays(), tour.getStatus().name(),
                new CategoryResponse(tour.getCategory().getId(), tour.getCategory().getName()),
                images.stream().map(image -> new ImageResponse(image.getId(), image.getImageUrl(), image.isCover(), image.getDisplayOrder())).toList(),
                details.stream().map(detail -> new PlaceResponse(detail.getDisplayOrder(), detail.getPlace().getId(),
                        detail.getPlace().getName(), detail.getPlace().getDescription())).toList(),
                departures.stream().map(DepartureResponse::from).toList(),
                seasonResp,
                mainPlace);
    }

    public record CategoryResponse(Integer id, String name) {}
    public record ImageResponse(Integer id, String imageUrl, boolean isCover, Integer displayOrder) {}
    public record PlaceResponse(Integer displayOrder, Integer id, String name, String description) {}
    public record SeasonResponse(Integer id, String name, Integer startMonth, Integer startDay, Integer endMonth, Integer endDay) {}
}
