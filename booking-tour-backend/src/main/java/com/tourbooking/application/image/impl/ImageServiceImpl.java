package com.tourbooking.application.image.impl;

import com.tourbooking.application.image.ImageService;
import com.tourbooking.domain.tour.TourImage;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourImageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ImageServiceImpl implements ImageService {
    private final JpaTourImageRepository jpaTourImageRepository;
    @Override
    public List<TourImage> findByTourId(Integer tourId) {
        return this.jpaTourImageRepository.findByTourId(tourId);
    }
}
