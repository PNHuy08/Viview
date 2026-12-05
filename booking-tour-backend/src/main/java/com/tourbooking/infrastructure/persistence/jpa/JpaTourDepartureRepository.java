package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public interface JpaTourDepartureRepository extends JpaRepository<TourDeparture, Integer> {

    List<TourDeparture> findByTourIdAndStatusOrderByStartAtAsc(
            Integer tourId,
            DepartureStatus status
    );

    List<TourDeparture> findByTourIdOrderByStartAtAsc(Integer tourId);

    List<TourDeparture> findByTourIdAndStartAtAfterOrderByStartAtAsc(
            Integer tourId,
            Instant startAt
    );

    boolean existsByTourId(Integer tourId);

    @Query("""
            SELECT d.tourId, COUNT(d)
            FROM TourDeparture d
            WHERE d.tourId IN :tourIds
              AND d.startAt >= :now
              AND d.status = com.tourbooking.domain.departure.DepartureStatus.OPEN
            GROUP BY d.tourId
            """)
    List<Object[]> countUpcomingDeparturesByTourIds(
            @Param("tourIds") List<Integer> tourIds,
            @Param("now") Instant now
    );

    @Query("""
            SELECT d.tourId, COUNT(d)
            FROM TourDeparture d
            WHERE d.tourId IN :tourIds
              AND d.status <> com.tourbooking.domain.departure.DepartureStatus.CANCELLED
            GROUP BY d.tourId
            """)
    List<Object[]> countAllDeparturesByTourIds(
            @Param("tourIds") List<Integer> tourIds
    );
}