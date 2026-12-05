package com.tourbooking.application.tourdetail;

import com.tourbooking.domain.tour.TourDetail;

import java.util.List;

public interface TourDetailService {
    List<TourDetail> findByTourIdOrderByDisplayOrderAsc(Integer tourId);
}
