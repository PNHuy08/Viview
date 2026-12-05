package com.tourbooking.presentation.place.dto.response;

import com.tourbooking.domain.place.Place;
import com.tourbooking.domain.place.PlaceRegion;

public record PlaceResponse(
        Integer id,
        String name,
        String description,
        String province,
        PlaceRegion region,
        String imageUrl,
        Boolean isActive,
        long tourCount
) {
    public static PlaceResponse from(Place place, long tourCount) {
        return new PlaceResponse(
                place.getId(),
                place.getName(),
                place.getDescription(),
                place.getProvince(),
                place.getRegion(),
                place.getImageUrl(),
                place.getIsActive() != null ? place.getIsActive() : true,
                tourCount
        );
    }
}
