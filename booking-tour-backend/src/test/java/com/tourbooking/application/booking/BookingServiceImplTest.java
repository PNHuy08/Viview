package com.tourbooking.application.booking;

import com.tourbooking.application.bill.BillService;
import com.tourbooking.application.booking.impl.BookingServiceImpl;
import com.tourbooking.application.payment.PaymentService;
import com.tourbooking.application.booking.DepartureCapacityService;
import com.tourbooking.application.tour.TourService;
import com.tourbooking.domain.booking.Booking;
import com.tourbooking.domain.booking.BookingStatus;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.presentation.booking.dto.request.CreateBookingRequest;
import com.tourbooking.presentation.booking.dto.response.BookingResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import com.tourbooking.infrastructure.persistence.jpa.JpaBookingRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceImplTest {
    @Mock JpaBookingRepository repository;
    @Mock TourService tours;
    @Mock BillService bills;
    @Mock DepartureCapacityService capacity;
    @Mock PaymentService paymentService;
    @InjectMocks BookingServiceImpl service;

    @Test
    void createsPendingBookingWithServerCalculatedTicketPriceAndBill() {
        TourDeparture departure = departure(10, 4);
        Tour tour = tour(10, "250.00");
        when(tours.getOpenDeparture(1)).thenReturn(departure);
        when(tours.getCustomerTour(10)).thenReturn(tour);
        when(capacity.hasCapacity(departure, 2, 1)).thenReturn(true);
        when(repository.save(any(Booking.class))).thenAnswer(invocation -> {
            Booking booking = invocation.getArgument(0);
            booking.setId(7);
            return booking;
        });

        BookingResponse response = service.create(42, new CreateBookingRequest(1, 1, 2,null));

        ArgumentCaptor<Booking> bookingCaptor = ArgumentCaptor.forClass(Booking.class);
        verify(repository).save(bookingCaptor.capture());
        Booking saved = bookingCaptor.getValue();
        assertEquals(BookingStatus.PENDING_PAYMENT, saved.getStatus());
        assertEquals(new BigDecimal("500.00"), saved.getTotalPrice());
        verify(bills).create(7, new BigDecimal("500.00"));
        assertEquals("PENDING_PAYMENT", response.status());
    }

    @Test
    void rejectsBookingWhenDepartureCapacityIsFull() {
        when(tours.getOpenDeparture(1)).thenReturn(departure(10, 2));
        when(capacity.hasCapacity(any(TourDeparture.class), eq(1), eq(0))).thenReturn(false);

        BusinessConflictException exception = assertThrows(BusinessConflictException.class,
                () -> service.create(42, new CreateBookingRequest(1, 0, 1,null)));

        assertEquals("DEPARTURE_FULL", exception.getCode());
        verify(repository, never()).save(any());
        verifyNoInteractions(bills);
    }

    @Test
    void rejectsInvalidQuantitiesBeforePersistence() {
        assertThrows(IllegalArgumentException.class,
                () -> service.create(42, new CreateBookingRequest(1, 3, 2,null)));
        verifyNoInteractions(repository, tours, bills);
    }

    @Test
    void propagatesMissingOrUnavailableDeparture() {
        when(tours.getOpenDeparture(99)).thenThrow(new ResourceNotFoundException("Departure not found"));

        assertThrows(ResourceNotFoundException.class,
                () -> service.create(42, new CreateBookingRequest(99, 0, 1,null)));
        verifyNoInteractions(repository, bills);
    }

    @Test
    void rejectsInactiveTourBeforeCreatingBooking() {
        when(tours.getOpenDeparture(1)).thenReturn(departure(10, 2));
        when(capacity.hasCapacity(any(TourDeparture.class), eq(1), eq(0))).thenReturn(true);
        when(tours.getCustomerTour(10)).thenThrow(new ResourceNotFoundException("Tour not found"));

        assertThrows(ResourceNotFoundException.class,
                () -> service.create(42, new CreateBookingRequest(1, 0, 1,null)));
        verify(repository, never()).save(any());
        verifyNoInteractions(bills);
    }

    @Test
    void rejectsWhenOccupiedAndRequestedCapacityExceedDepartureCapacity() {
        TourDeparture departure = departure(10, 10);
        when(tours.getOpenDeparture(1)).thenReturn(departure);
        when(capacity.hasCapacity(departure, 3, 2)).thenReturn(false);

        assertThrows(BusinessConflictException.class,
                () -> service.create(42, new CreateBookingRequest(1, 2, 3,null)));
        verify(repository, never()).save(any());
    }

    @Test
    void listsOnlyOwnedBookingsInReverseBookingOrder() {
        Booking first = booking(8, BookingStatus.CONFIRMED);
        Booking second = booking(7, BookingStatus.PENDING_PAYMENT);
        when(repository.findAllByUserIdOrderByBookedAtDesc(42)).thenReturn(List.of(first, second));

        List<BookingResponse> response = service.listOwned(42);

        assertEquals(List.of(8, 7), response.stream().map(BookingResponse::id).toList());
        verify(repository).findAllByUserIdOrderByBookedAtDesc(42);
    }

    @Test
    void cancelsOwnedPendingOrConfirmedBooking() {
        Booking booking = booking(8, BookingStatus.CONFIRMED);
        when(repository.findByIdAndUserId(8, 42)).thenReturn(Optional.of(booking));
        when(repository.save(booking)).thenReturn(booking);

        BookingResponse response = service.cancel(8, 42);

        assertEquals(BookingStatus.CANCELLED.name(), response.status());
        verify(repository).save(booking);
        verify(paymentService).refundByBooking(8, 42);
    }

    @Test
    void rejectsCancellationForCompletedOrCancelledBooking() {
        Booking booking = booking(8, BookingStatus.COMPLETED);
        when(repository.findByIdAndUserId(8, 42)).thenReturn(Optional.of(booking));

        BusinessConflictException exception = assertThrows(BusinessConflictException.class,
                () -> service.cancel(8, 42));

        assertEquals("BOOKING_STATE_CONFLICT", exception.getCode());
        verify(repository, never()).save(any());
    }

    private TourDeparture departure(Integer id, Integer capacity) {
        TourDeparture departure = new TourDeparture();
        departure.setId(id);
        departure.setTourId(10);
        departure.setCapacity(capacity);
        departure.setStatus(DepartureStatus.OPEN);
        return departure;
    }

    private Tour tour(Integer id, String price) {
        Tour tour = new Tour();
        tour.setId(id);
        tour.setPrice(new BigDecimal(price));
        return tour;
    }

    private Booking booking(Integer id, BookingStatus status) {
        Booking booking = new Booking();
        booking.setId(id);
        booking.setUserId(42);
        booking.setDepartureId(10);
        booking.setBookedAt(Instant.parse("2026-01-01T00:00:00Z").plusSeconds(id));
        booking.setChildQuantity(0);
        booking.setTicketQuantity(1);
        booking.setTotalPrice(new BigDecimal("250.00"));
        booking.setStatus(status);
        return booking;
    }
}
