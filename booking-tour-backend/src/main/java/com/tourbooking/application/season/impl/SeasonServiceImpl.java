package com.tourbooking.application.season.impl;

import com.tourbooking.application.season.SeasonService;
import com.tourbooking.domain.season.Season;
import com.tourbooking.infrastructure.persistence.jpa.JpaSeasonRepository;
import com.tourbooking.presentation.season.dto.response.SeasonResponse;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SeasonServiceImpl implements SeasonService {
    private final JpaSeasonRepository seasonRepository;

    @Override
    @Transactional(readOnly = true)
    public List<SeasonResponse> list() {
        return seasonRepository.findAllByOrderByIdAsc().stream()
                .map(SeasonResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Season getById(Integer id) {
        if (id == null) return null;
        return seasonRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy mùa du lịch: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public Season getYearRound() {
        return seasonRepository
                .findFirstByStartMonthAndStartDayAndEndMonthAndEndDayOrderByIdAsc(1, 1, 12, 31)
                .orElseThrow(() -> new IllegalStateException("Year-round season is missing"));
    }
}
