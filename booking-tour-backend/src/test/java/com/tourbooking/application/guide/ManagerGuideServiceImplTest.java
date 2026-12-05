package com.tourbooking.application.guide;

import com.tourbooking.application.guide.impl.ManagerGuideServiceImpl;
import com.tourbooking.domain.booking.Booking;
import com.tourbooking.domain.booking.BookingStatus;
import com.tourbooking.domain.departure.AssignmentStatus;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.domain.user.User;
import com.tourbooking.infrastructure.persistence.jpa.JpaBookingRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourDepartureRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaUserRepository;
import com.tourbooking.presentation.manager.dto.response.GuideAssignedTourResponse;
import com.tourbooking.presentation.manager.dto.response.ManagerGuideResponse;
import com.tourbooking.presentation.manager.dto.response.ManagerTourDepartureOptionResponse;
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
class ManagerGuideServiceImplTest {

    @Mock
    private JpaUserRepository userRepository;
    @Mock
    private JpaTourDepartureRepository departureRepository;
    @Mock
    private JpaTourRepository tourRepository;
    @Mock
    private JpaBookingRepository bookingRepository;

    @InjectMocks
    private ManagerGuideServiceImpl managerGuideService;

    private User guideUser;
    private Tour tour;
    private TourDeparture departure;

    @BeforeEach
    void setUp() {
        Role guideRole = new Role(RoleType.TOUR_GUIDE);
        guideUser = User.createByAdministrator("Trần Quốc Hưng", "guide@example.com", "hash", guideRole);
        guideUser.setId(1);
        guideUser.setPhone("0988776655");

        tour = new Tour();
        tour.setId(10);
        tour.setTourCode("TOUR-QN-001");
        tour.setTitle("Vịnh Hạ Long 3N2Đ");
        tour.setDurationDays(3);

        departure = new TourDeparture();
        departure.setId(100);
        departure.setTourId(10);
        departure.setTourGuideId(1);
        departure.setCapacity(30);
        departure.setStartAt(Instant.now().plus(2, ChronoUnit.DAYS));
        departure.setEndAt(Instant.now().plus(5, ChronoUnit.DAYS));
        departure.setStatus(DepartureStatus.OPEN);
        departure.setAssignmentStatus(AssignmentStatus.ACCEPTED);
    }

    @Test
    void getGuidesOverview_ShouldReturnGuideWithAssignedToursAndStatistics() {
        when(userRepository.findAll()).thenReturn(List.of(guideUser));
        when(departureRepository.findAll()).thenReturn(List.of(departure));
        when(tourRepository.findAll()).thenReturn(List.of(tour));

        Booking booking = new Booking();
        booking.setId(500);
        booking.setDepartureId(100);
        booking.setTicketQuantity(2);
        booking.setChildQuantity(1);
        booking.setIsCheckedIn(true);
        booking.setStatus(BookingStatus.CONFIRMED);

        when(bookingRepository.findAll()).thenReturn(List.of(booking));

        List<ManagerGuideResponse> result = managerGuideService.getGuidesOverview();

        assertNotNull(result);
        assertEquals(1, result.size());

        ManagerGuideResponse guideRes = result.get(0);
        assertEquals(1, guideRes.id());
        assertEquals("Trần Quốc Hưng", guideRes.fullName());
        assertEquals("AVAILABLE", guideRes.currentStatus());
        assertEquals(1, guideRes.totalDepartures());
        assertEquals(1, guideRes.activeDeparturesCount());
        assertEquals(1, guideRes.assignedTours().size());

        GuideAssignedTourResponse assignedTour = guideRes.assignedTours().get(0);
        assertEquals(100, assignedTour.departureId());
        assertEquals("Vịnh Hạ Long 3N2Đ", assignedTour.tourTitle());
        assertEquals(3, assignedTour.bookedSeats());
        assertEquals(3, assignedTour.checkedInSeats());
    }

    @Test
    void getAvailableDeparturesForAssignment_ShouldReturnNonCancelledDepartures() {
        when(departureRepository.findAll()).thenReturn(List.of(departure));
        when(tourRepository.findAll()).thenReturn(List.of(tour));
        when(userRepository.findAll()).thenReturn(List.of(guideUser));

        List<ManagerTourDepartureOptionResponse> options = managerGuideService.getAvailableDeparturesForAssignment();

        assertNotNull(options);
        assertEquals(1, options.size());
        assertEquals(100, options.get(0).departureId());
        assertEquals("Trần Quốc Hưng", options.get(0).currentGuideName());
    }

    @Test
    void assignTourGuide_Success() {
        User newGuide = User.createByAdministrator("Phạm Minh Tuấn", "tuan@example.com", "hash", new Role(RoleType.TOUR_GUIDE));
        newGuide.setId(2);

        when(userRepository.findById(2)).thenReturn(Optional.of(newGuide));
        when(departureRepository.findById(100)).thenReturn(Optional.of(departure));
        when(departureRepository.save(any(TourDeparture.class))).thenAnswer(i -> i.getArgument(0));
        when(tourRepository.findById(10)).thenReturn(Optional.of(tour));
        when(bookingRepository.findAll()).thenReturn(List.of());

        GuideAssignedTourResponse response = managerGuideService.assignTourGuide(100, 2);

        assertNotNull(response);
        assertEquals(100, response.departureId());
        assertEquals(AssignmentStatus.PENDING, response.assignmentStatus());
        verify(departureRepository).save(departure);
        assertEquals(2, departure.getTourGuideId());
    }

    @Test
    void assignTourGuide_ThrowsExceptionWhenDepartureCompleted() {
        departure.setStatus(DepartureStatus.COMPLETED);

        when(userRepository.findById(1)).thenReturn(Optional.of(guideUser));
        when(departureRepository.findById(100)).thenReturn(Optional.of(departure));

        assertThrows(BusinessConflictException.class, () ->
                managerGuideService.assignTourGuide(100, 1)
        );
    }

    @Test
    void assignTourGuide_ThrowsExceptionWhenGuideNotFound() {
        when(userRepository.findById(999)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
                managerGuideService.assignTourGuide(100, 999)
        );
    }
}
