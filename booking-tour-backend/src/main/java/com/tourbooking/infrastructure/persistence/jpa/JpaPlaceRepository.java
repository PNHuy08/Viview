package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.place.Place;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JpaPlaceRepository extends JpaRepository<Place, Integer> {

    List<Place> findByIsActiveTrueOrderByNameAsc();

    List<Place> findAllByOrderByNameAsc();

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Integer id);
}
