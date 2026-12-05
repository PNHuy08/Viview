package com.tourbooking.presentation.tour.dto.response;

import com.tourbooking.domain.place.Place;
import com.tourbooking.domain.place.PlaceRegion;

/** Main place of a tour (tour_details with display_order = 1). */
public record TourPlaceResponse(Integer id, String name, String province, PlaceRegion region, Boolean isActive) {
    public static TourPlaceResponse from(Place place) {
        if (place == null) {
            return null;
        }
        return new TourPlaceResponse(
                place.getId(),
                place.getName(),
                place.getProvince(),
                place.getRegion(),
                place.getIsActive() != null ? place.getIsActive() : true);
    }
}
