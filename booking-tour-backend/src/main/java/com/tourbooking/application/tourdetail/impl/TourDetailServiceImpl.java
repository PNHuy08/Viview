package com.tourbooking.application.tourdetail.impl;

import com.tourbooking.application.tourdetail.TourDetailService;
import com.tourbooking.domain.tour.TourDetail;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourDetailRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TourDetailServiceImpl implements TourDetailService {

    private final JpaTourDetailRepository tourDetailRepository;
    public List<TourDetail> findByTourIdOrderByDisplayOrderAsc(Integer tourId){
        return this.tourDetailRepository.findByTourIdOrderByDisplayOrderAsc(tourId);
    }

}
