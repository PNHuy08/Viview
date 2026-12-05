package com.tourbooking.presentation.season.dto.response;

import com.tourbooking.domain.season.Season;

public record SeasonResponse(
        Integer id,
        String name,
        Integer startMonth,
        Integer startDay,
        Integer endMonth,
        Integer endDay,
        String rangeText
) {
    public static SeasonResponse from(Season season) {
        if (season == null) return null;
        String rangeText = String.format("Tháng %d - Tháng %d (Từ %02d/%02d đến %02d/%02d)",
                season.getStartMonth(), season.getEndMonth(),
                season.getStartDay(), season.getStartMonth(),
                season.getEndDay(), season.getEndMonth());
        return new SeasonResponse(
                season.getId(),
                season.getName(),
                season.getStartMonth(),
                season.getStartDay(),
                season.getEndMonth(),
                season.getEndDay(),
                rangeText
        );
    }
}
