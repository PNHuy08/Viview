package com.tourbooking.application.guide;

import com.tourbooking.application.guide.impl.GuideServiceImpl;
import com.tourbooking.domain.booking.Booking;
import com.tourbooking.domain.booking.BookingStatus;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.notification.Notification;
import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.domain.user.User;
import com.tourbooking.infrastructure.persistence.jpa.JpaBookingRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaNotificationRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourDepartureRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaUserRepository;
import com.tourbooking.presentation.guide.dto.response.GuideDepartureResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class GuideServiceImplTest {

    @Mock
    private JpaTourDepartureRepository departureRepository;
    @Mock
    private JpaTourRepository tourRepository;
    @Mock
    private JpaUserRepository userRepository;
    @Mock
    private JpaBookingRepository bookingRepository;
    @Mock
    private JpaNotificationRepository notificationRepository;

    @InjectMocks
    private GuideServiceImpl guideService;

    private User guideUser;
    private Tour tour;
    private TourDeparture departure;

    @BeforeEach
    void setUp() {
        guideUser = User.createByAdministrator("Nguyễn Thu Hà", "guide.tu@tourbooking.vn", "hash", new Role(RoleType.TOUR_GUIDE));
        guideUser.setId(10);

        tour = new Tour();
        tour.setId(1);
        tour.setTourCode("TOUR-001");
        tour.setTitle("Khám Phá Vịnh Hạ Long");
        tour.setDurationDays(3);

        departure = new TourDeparture();
        departure.setId(101);
        departure.setTourId(1);
        departure.setTourGuideId(10);
        departure.setCapacity(20);
        departure.setStartAt(Instant.now().minus(2, ChronoUnit.DAYS));
        departure.setEndAt(Instant.now());
        departure.setStatus(DepartureStatus.OPEN);
    }

    @Test
    void getMyDepartures_ReturnsSortedAssignedDepartures() {
        when(userRepository.findByEmail("guide.tu@tourbooking.vn")).thenReturn(Optional.of(guideUser));
        when(departureRepository.findAll()).thenReturn(List.of(departure));
        when(tourRepository.findAllById(List.of(1))).thenReturn(List.of(tour));
        when(bookingRepository.countReservedSeats(101)).thenReturn(15);

        List<GuideDepartureResponse> result = guideService.getMyDepartures("guide.tu@tourbooking.vn");

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(101, result.get(0).departureId());
        assertEquals("DEP-1-101", result.get(0).departureCode());
        assertEquals("Khám Phá Vịnh Hạ Long", result.get(0).tourTitle());
        assertEquals(15, result.get(0).bookedSeats());
        assertEquals(20, result.get(0).capacity());
        assertEquals(DepartureStatus.OPEN, result.get(0).status());
    }

    @Test
    void getMyDepartures_ThrowsWhenUserNotFound() {
        when(userRepository.findByEmail("unknown@tourbooking.vn")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
                guideService.getMyDepartures("unknown@tourbooking.vn"));
    }

    @Test
    void startDeparture_UpdatesStatusToInProgress() {
        when(userRepository.findByEmail("guide.tu@tourbooking.vn")).thenReturn(Optional.of(guideUser));
        when(departureRepository.findById(101)).thenReturn(Optional.of(departure));
        when(departureRepository.save(any(TourDeparture.class))).thenAnswer(i -> i.getArgument(0));
        when(tourRepository.findById(1)).thenReturn(Optional.of(tour));
        when(bookingRepository.countReservedSeats(101)).thenReturn(15);

        GuideDepartureResponse response = guideService.startDeparture(101, "guide.tu@tourbooking.vn");

        assertNotNull(response);
        assertEquals(DepartureStatus.IN_PROGRESS, response.status());
        verify(departureRepository, times(1)).save(departure);
    }

    @Test
    void completeDeparture_UpdatesDepartureAndConfirmedBookingsToCompletedAndSendsNotifications() {
        Booking booking1 = new Booking();
        booking1.setId(501);
        booking1.setUserId(20);
        booking1.setDepartureId(101);
        booking1.setStatus(BookingStatus.CONFIRMED);

        Booking booking2 = new Booking();
        booking2.setId(502);
        booking2.setUserId(21);
        booking2.setDepartureId(101);
        booking2.setStatus(BookingStatus.CANCELLED);

        when(userRepository.findByEmail("guide.tu@tourbooking.vn")).thenReturn(Optional.of(guideUser));
        when(departureRepository.findById(101)).thenReturn(Optional.of(departure));
        when(departureRepository.save(any(TourDeparture.class))).thenAnswer(i -> i.getArgument(0));
        when(bookingRepository.findAll()).thenReturn(List.of(booking1, booking2));
        when(tourRepository.findById(1)).thenReturn(Optional.of(tour));
        when(bookingRepository.countReservedSeats(101)).thenReturn(15);

        GuideDepartureResponse response = guideService.completeDeparture(101, "guide.tu@tourbooking.vn");

        assertNotNull(response);
        assertEquals(DepartureStatus.COMPLETED, response.status());
        assertEquals(BookingStatus.COMPLETED, booking1.getStatus());
        assertEquals(BookingStatus.CANCELLED, booking2.getStatus());
        verify(bookingRepository, times(1)).save(booking1);
        verify(bookingRepository, never()).save(booking2);
        verify(notificationRepository, times(1)).save(any(Notification.class));
    }

    @Test
    void completeDeparture_ThrowsWhenUserIsNotAssignedGuide() {
        TourDeparture otherDeparture = new TourDeparture();
        otherDeparture.setId(102);
        otherDeparture.setTourGuideId(99); // different guide

        when(userRepository.findByEmail("guide.tu@tourbooking.vn")).thenReturn(Optional.of(guideUser));
        when(departureRepository.findById(102)).thenReturn(Optional.of(otherDeparture));

        BusinessConflictException ex = assertThrows(BusinessConflictException.class, () ->
                guideService.completeDeparture(102, "guide.tu@tourbooking.vn"));

        assertEquals("ACCESS_DENIED", ex.getCode());
    }

    @Test
    void completeDeparture_ThrowsWhenDepartureIsCancelled() {
        departure.setStatus(DepartureStatus.CANCELLED);

        when(userRepository.findByEmail("guide.tu@tourbooking.vn")).thenReturn(Optional.of(guideUser));
        when(departureRepository.findById(101)).thenReturn(Optional.of(departure));

        BusinessConflictException ex = assertThrows(BusinessConflictException.class, () ->
                guideService.completeDeparture(101, "guide.tu@tourbooking.vn"));

        assertEquals("DEPARTURE_CANCELLED", ex.getCode());
    }
}
