package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.tour.Tour;
import com.tourbooking.domain.tour.TourStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface JpaTourRepository
        extends JpaRepository<Tour, Integer>, JpaSpecificationExecutor<Tour> {

    boolean existsByTourCode(String tourCode);

    Optional<Tour> findByTourCode(String tourCode);

    boolean existsByTourCodeAndIdNot(String tourCode, Integer id);

    boolean existsByCategoryId(Integer categoryId);

    @EntityGraph(attributePaths = "category")
    List<Tour> findByStatusAndTitleContainingIgnoreCase(
            TourStatus status,
            String title
    );

    @EntityGraph(attributePaths = "category")
    List<Tour> findByStatus(TourStatus status);

    @EntityGraph(attributePaths = "category")
    Optional<Tour> findById(Integer id);

    default Optional<Tour> getTourById(Integer id) {
        return findById(id);
    }
}