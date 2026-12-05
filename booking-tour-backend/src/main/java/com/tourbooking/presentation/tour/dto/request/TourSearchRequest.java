package com.tourbooking.presentation.tour.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TourSearchRequest {
    private String keyword;
    private Long placeId;
    private LocalDate departureDate;
    private Long categoryId;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;

    public static TourSearchRequest from(String keyword, Long placeId, LocalDate departureDate, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice){
        return TourSearchRequest.builder()
                .placeId(placeId)
                .keyword(keyword)
                .departureDate(departureDate)
                .categoryId(categoryId)
                .minPrice(minPrice)
                .maxPrice(maxPrice)
                .build();
    }
}