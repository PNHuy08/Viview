package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.booking.Booking;
import com.tourbooking.domain.booking.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface JpaBookingRepository extends JpaRepository<Booking, Integer> {

    Optional<Booking> findByIdAndUserId(Integer id, Integer userId);

    List<Booking> findAllByUserIdOrderByBookedAtDesc(Integer userId);

    @Query("""
            SELECT COALESCE(SUM(b.ticketQuantity + b.childQuantity), 0)
            FROM Booking b
            WHERE b.departureId = :departureId
              AND b.status IN (
                  com.tourbooking.domain.booking.BookingStatus.PENDING_PAYMENT,
                  com.tourbooking.domain.booking.BookingStatus.CONFIRMED
              )
            """)
    Integer countReservedSeats(@Param("departureId") Integer departureId);

    @Query("""
            SELECT b
            FROM Booking b, TourDeparture d
            WHERE b.departureId = d.id
              AND b.userId = :userId
              AND d.tourId = :tourId
              AND b.status = com.tourbooking.domain.booking.BookingStatus.COMPLETED
            """)
    List<Booking> findCompletedBookingsByUserAndTour(
            @Param("userId") Integer userId,
            @Param("tourId") Integer tourId
    );

    @Query("""
            SELECT b
            FROM Booking b, TourDeparture d
            WHERE b.departureId = d.id
              AND b.userId = :userId
              AND d.tourId = :tourId
            """)
    List<Booking> findBookingsByUserAndTour(
            @Param("userId") Integer userId,
            @Param("tourId") Integer tourId
    );

    boolean existsByDepartureId(Integer departureId);
}