package com.tourbooking.presentation.tour.dto.request;

import com.tourbooking.domain.tour.TourStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public record CreateTourRequest(
        @NotBlank @Size(max = 50) String tourCode,
        @NotBlank @Size(max = 255) String title,
        String description,
        @NotNull @PositiveOrZero BigDecimal price,
        @NotNull @Min(1) @Max(7) Integer durationDays,
        @NotNull Integer categoryId,
        @NotNull Integer placeId,
        TourStatus status,
        String imageUrl,
        Integer seasonId,
        List<String> images,
        Integer coverImageIndex) {
    public CreateTourRequest(String tourCode, String title, String description, BigDecimal price, Integer durationDays, Integer categoryId, Integer placeId) {
        this(tourCode, title, description, price, durationDays, categoryId, placeId, TourStatus.ACTIVE, null, null, null, null);
    }
    public CreateTourRequest(String tourCode, String title, String description, BigDecimal price, Integer durationDays, Integer categoryId, Integer placeId, TourStatus status) {
        this(tourCode, title, description, price, durationDays, categoryId, placeId, status, null, null, null, null);
    }
    public CreateTourRequest(String tourCode, String title, String description, BigDecimal price, Integer durationDays, Integer categoryId, Integer placeId, TourStatus status, String imageUrl) {
        this(tourCode, title, description, price, durationDays, categoryId, placeId, status, imageUrl, null, null, null);
    }
}
