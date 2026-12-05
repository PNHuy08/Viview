package com.tourbooking.presentation.category.dto.response;

import com.tourbooking.domain.category.TourCategory;

public record CategoryResponse(Integer id, String name, Boolean isActive) {
    public CategoryResponse(Integer id, String name) {
        this(id, name, true);
    }

    public static CategoryResponse from(TourCategory category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getIsActive() != null ? category.getIsActive() : true
        );
    }
}
