package com.tourbooking.application.booking.impl;

import com.tourbooking.application.booking.DepartureCapacityService;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.infrastructure.persistence.jpa.JpaBookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DepartureCapacityServiceImpl implements DepartureCapacityService {
    private final JpaBookingRepository bookings;

    @Override
    public int occupiedCapacity(Integer departureId) {
        return bookings.countReservedSeats(departureId);
    }

    @Override
    public int remainingCapacity(TourDeparture departure) {
        return departure.getCapacity() - occupiedCapacity(departure.getId());
    }

    @Override
    public boolean hasCapacity(TourDeparture departure, int ticketQuantity, int childQuantity) {
        int requestedCapacity = ticketQuantity + childQuantity;
        return remainingCapacity(departure) >= requestedCapacity;
    }
}
