package com.tourbooking.presentation.tour.dto.request;

import com.tourbooking.domain.tour.TourStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;

public record UpdateTourRequest(
        @Size(max = 50) String tourCode,
        @NotBlank @Size(max = 255) String title,
        String description,
        @DecimalMin(value = "0.0", inclusive = true) BigDecimal price,
        @Positive Integer durationDays,
        @NotNull @Positive Integer categoryId,
        @NotNull @Positive Integer placeId,
        TourStatus status,
        String imageUrl,
        Integer seasonId,
        List<String> images,
        Integer coverImageIndex
) {
    public UpdateTourRequest(String tourCode, String title, String description, BigDecimal price, Integer durationDays, Integer categoryId, Integer placeId, TourStatus status) {
        this(tourCode, title, description, price, durationDays, categoryId, placeId, status, null, null, null, null);
    }
    public UpdateTourRequest(String tourCode, String title, String description, BigDecimal price, Integer durationDays, Integer categoryId, Integer placeId, TourStatus status, String imageUrl) {
        this(tourCode, title, description, price, durationDays, categoryId, placeId, status, imageUrl, null, null, null);
    }
}
