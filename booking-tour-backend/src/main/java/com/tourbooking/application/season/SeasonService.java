package com.tourbooking.application.season;

import com.tourbooking.domain.season.Season;
import com.tourbooking.presentation.season.dto.response.SeasonResponse;

import java.util.List;

public interface SeasonService {
    List<SeasonResponse> list();
    Season getById(Integer id);

    /** Default season of a tour: "Quanh Năm / Không giới hạn mùa" (01/01 to 31/12). */
    Season getYearRound();
}
