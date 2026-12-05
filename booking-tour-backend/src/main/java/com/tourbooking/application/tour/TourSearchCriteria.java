package com.tourbooking.application.tour;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TourSearchCriteria(String keyword, Integer placeId, LocalDate departureDate,
                Integer categoryId, BigDecimal minPrice, BigDecimal maxPrice, Integer seasonId) {
    public TourSearchCriteria(String keyword, Integer placeId, LocalDate departureDate,
                Integer categoryId, BigDecimal minPrice, BigDecimal maxPrice) {
        this(keyword, placeId, departureDate, categoryId, minPrice, maxPrice, null);
    }
}
