package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.tour.TourImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface JpaTourImageRepository extends JpaRepository<TourImage, Integer> {

    List<TourImage> findByTourId(Integer tourId);

    List<TourImage> findByTourIdOrderByIsCoverDescDisplayOrderAscIdAsc(Integer tourId);

    List<TourImage> findByTourIdInOrderByIdAsc(Collection<Integer> tourIds);

    List<TourImage> findByTourIdInOrderByIsCoverDescDisplayOrderAscIdAsc(
            Collection<Integer> tourIds
    );

    Optional<TourImage> findByIdAndTourId(Integer id, Integer tourId);

    void deleteByTourId(Integer tourId);
}