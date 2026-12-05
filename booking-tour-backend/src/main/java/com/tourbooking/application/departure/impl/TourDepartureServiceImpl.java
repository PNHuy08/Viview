package com.tourbooking.application.departure.impl;

import com.tourbooking.application.booking.BookingService;
import com.tourbooking.application.departure.TourDepartureService;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourDepartureRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TourDepartureServiceImpl implements TourDepartureService {
    private final JpaTourDepartureRepository departureRepository;

    @Override
    public List<TourDeparture> findByTourIdAndStatusOrderByStartAtAsc(Integer tourId, DepartureStatus status) {
        return this.departureRepository.findByTourIdAndStatusOrderByStartAtAsc(tourId,status);
    }

    @Override
    public boolean existsByTourId(Integer tourId) {
        return this.departureRepository.existsByTourId(tourId);
    }
}
