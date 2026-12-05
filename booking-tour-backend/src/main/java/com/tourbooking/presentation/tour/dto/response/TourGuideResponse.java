package com.tourbooking.presentation.tour.dto.response;

import com.tourbooking.domain.user.User;

public record TourGuideResponse(Integer id, String fullName, String phone) {

    public static TourGuideResponse from(User user) {
        return new TourGuideResponse(user.getId(), user.getFullName(), user.getPhone());
    }
}
