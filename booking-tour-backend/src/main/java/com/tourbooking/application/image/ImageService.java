package com.tourbooking.application.image;

import com.tourbooking.domain.tour.TourImage;

import java.util.List;

public interface ImageService {
    List<TourImage> findByTourId(Integer tourId);
}
