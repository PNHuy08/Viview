package com.tourbooking.application.departure;

import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;

import java.util.List;

public interface TourDepartureService {
    List<TourDeparture> findByTourIdAndStatusOrderByStartAtAsc(Integer tourId, DepartureStatus status);
    boolean existsByTourId(Integer tourId);
}
