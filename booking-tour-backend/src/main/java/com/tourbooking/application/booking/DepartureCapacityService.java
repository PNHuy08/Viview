package com.tourbooking.application.booking;

import com.tourbooking.domain.departure.TourDeparture;

public interface DepartureCapacityService {
    int occupiedCapacity(Integer departureId);

    int remainingCapacity(TourDeparture departure);

    boolean hasCapacity(TourDeparture departure, int ticketQuantity, int childQuantity);
}