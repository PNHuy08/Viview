package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.category.TourCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JpaTourCategoryRepository extends JpaRepository<TourCategory, Integer> {

    List<TourCategory> findAllByOrderByNameAsc();

    List<TourCategory> findByIsActiveTrueOrderByNameAsc();

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Integer id);
}