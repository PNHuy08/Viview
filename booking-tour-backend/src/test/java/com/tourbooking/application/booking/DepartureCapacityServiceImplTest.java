package com.tourbooking.application.booking;

import com.tourbooking.application.booking.impl.DepartureCapacityServiceImpl;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.infrastructure.persistence.jpa.JpaBookingRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DepartureCapacityServiceImplTest {
    @Mock JpaBookingRepository bookings;
    @InjectMocks DepartureCapacityServiceImpl service;

    @Test
    void usesTicketAndChildQuantityForRemainingAndRequestedCapacity() {
        TourDeparture departure = new TourDeparture();
        departure.setId(1);
        departure.setCapacity(10);
        when(bookings.countReservedSeats(1)).thenReturn(6);

        assertEquals(4, service.remainingCapacity(departure));
        assertTrue(service.hasCapacity(departure, 3, 1));
        assertFalse(service.hasCapacity(departure, 3, 2));
    }
}
