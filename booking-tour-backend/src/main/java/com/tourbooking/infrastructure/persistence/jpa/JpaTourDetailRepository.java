package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.tour.TourDetail;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.*;

public interface JpaTourDetailRepository extends JpaRepository<TourDetail, Integer> {
    @EntityGraph(attributePaths = "place")
    List<TourDetail> findByTourIdOrderByDisplayOrderAsc(Integer tourId);

    /** Rows of [placeId, number of distinct tours that use the place], tours of every status. */
    @Query("select d.place.id, count(distinct d.tourId) from TourDetail d group by d.place.id")
    List<Object[]> countToursByPlace();

    boolean existsByPlaceId(Integer placeId);

    @EntityGraph(attributePaths = "place")
    Optional<TourDetail> findByTourIdAndDisplayOrder(Integer tourId, Integer displayOrder);

    @EntityGraph(attributePaths = "place")
    List<TourDetail> findByTourIdInAndDisplayOrder(Collection<Integer> tourIds, Integer displayOrder);

    void deleteByTourId(Integer tourId);
}
