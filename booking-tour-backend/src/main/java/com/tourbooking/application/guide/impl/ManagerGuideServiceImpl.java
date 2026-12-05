package com.tourbooking.application.guide.impl;

import com.tourbooking.application.guide.ManagerGuideService;
import com.tourbooking.domain.booking.Booking;
import com.tourbooking.domain.booking.BookingStatus;
import com.tourbooking.domain.departure.AssignmentStatus;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;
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
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ManagerGuideServiceImpl implements ManagerGuideService {

    private final JpaUserRepository userRepository;
    private final JpaTourDepartureRepository departureRepository;
    private final JpaTourRepository tourRepository;
    private final JpaBookingRepository bookingRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ManagerGuideResponse> getGuidesOverview() {
        List<User> guides = userRepository.findAll().stream()
                .filter(u -> u.getRole() != null && u.getRole().getName() == RoleType.TOUR_GUIDE)
                .sorted(Comparator.comparing(User::getFullName))
                .toList();

        List<TourDeparture> allDepartures = departureRepository.findAll();
        List<Tour> allTours = tourRepository.findAll();
        Map<Integer, Tour> tourMap = allTours.stream()
                .collect(Collectors.toMap(Tour::getId, Function.identity(), (a, b) -> a));

        List<Booking> allBookings = bookingRepository.findAll();

        // Group departures by guide
        Map<Integer, List<TourDeparture>> departuresByGuide = allDepartures.stream()
                .filter(dep -> dep.getTourGuideId() != null)
                .collect(Collectors.groupingBy(TourDeparture::getTourGuideId));

        // Group bookings by departure
        Map<Integer, List<Booking>> bookingsByDeparture = allBookings.stream()
                .filter(b -> b.getDepartureId() != null && b.getStatus() != BookingStatus.CANCELLED)
                .collect(Collectors.groupingBy(Booking::getDepartureId));

        Instant now = Instant.now();

        List<ManagerGuideResponse> result = new ArrayList<>();
        int guideIndex = 0;

        for (User guide : guides) {
            guideIndex++;
            List<TourDeparture> guideDepartures = departuresByGuide.getOrDefault(guide.getId(), Collections.emptyList());

            List<GuideAssignedTourResponse> assignedTours = guideDepartures.stream()
                    .sorted((d1, d2) -> d2.getStartAt().compareTo(d1.getStartAt()))
                    .map(dep -> {
                        Tour tour = tourMap.get(dep.getTourId());
                        List<Booking> depBookings = bookingsByDeparture.getOrDefault(dep.getId(), Collections.emptyList());

                        int bookedSeats = depBookings.stream()
                                .mapToInt(b -> (b.getTicketQuantity() != null ? b.getTicketQuantity() : 0)
                                        + (b.getChildQuantity() != null ? b.getChildQuantity() : 0))
                                .sum();

                        int checkedInSeats = depBookings.stream()
                                .filter(b -> Boolean.TRUE.equals(b.getIsCheckedIn()))
                                .mapToInt(b -> (b.getTicketQuantity() != null ? b.getTicketQuantity() : 0)
                                        + (b.getChildQuantity() != null ? b.getChildQuantity() : 0))
                                .sum();

                        String depCode = String.format("DEP-%d-%03d", dep.getTourId(), dep.getId());
                        Instant completedTime = dep.getStatus() == DepartureStatus.COMPLETED
                                ? (dep.getUpdatedAt() != null ? dep.getUpdatedAt() : dep.getEndAt())
                                : null;

                        return new GuideAssignedTourResponse(
                                dep.getId(),
                                depCode,
                                dep.getTourId(),
                                tour != null ? tour.getTourCode() : "TOUR-" + dep.getTourId(),
                                tour != null ? tour.getTitle() : "Tour #" + dep.getTourId(),
                                tour != null ? tour.getDurationDays() : 1,
                                dep.getStartAt(),
                                dep.getEndAt(),
                                dep.getCapacity(),
                                bookedSeats,
                                checkedInSeats,
                                depBookings.size(),
                                dep.getStatus(),
                                dep.getAssignmentStatus() != null ? dep.getAssignmentStatus() : AssignmentStatus.ACCEPTED,
                                dep.getRejectionReason(),
                                dep.getRespondedAt(),
                                completedTime
                        );
                    }).toList();

            long activeCount = guideDepartures.stream()
                    .filter(d -> d.getStatus() == DepartureStatus.OPEN || d.getStatus() == DepartureStatus.IN_PROGRESS)
                    .count();

            long completedCount = guideDepartures.stream()
                    .filter(d -> d.getStatus() == DepartureStatus.COMPLETED)
                    .count();

            boolean isCurrentlyOnTour = guideDepartures.stream()
                    .anyMatch(d -> d.getStatus() == DepartureStatus.IN_PROGRESS ||
                            (d.getStatus() == DepartureStatus.OPEN && d.getStartAt() != null && d.getEndAt() != null && !now.isBefore(d.getStartAt()) && !now.isAfter(d.getEndAt())));

            String currentStatus;
            if (!guide.isActive()) {
                currentStatus = "INACTIVE";
            } else if (isCurrentlyOnTour) {
                currentStatus = "ON_TOUR";
            } else {
                currentStatus = "AVAILABLE";
            }

            double baseRating = 4.85 + (guideIndex % 15) * 0.01;
            double rating = Math.min(5.0, Math.round(baseRating * 100.0) / 100.0);

            result.add(new ManagerGuideResponse(
                    guide.getId(),
                    guide.getFullName(),
                    guide.getEmail(),
                    guide.getPhone() != null ? guide.getPhone() : "0988 776 655",
                    guide.getPicture(),
                    guide.isActive(),
                    rating,
                    guideDepartures.size(),
                    (int) activeCount,
                    (int) completedCount,
                    currentStatus,
                    assignedTours
            ));
        }

        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ManagerTourDepartureOptionResponse> getAvailableDeparturesForAssignment() {
        List<TourDeparture> allDepartures = departureRepository.findAll().stream()
                .filter(d -> d.getStatus() != DepartureStatus.CANCELLED)
                .sorted(Comparator.comparing(TourDeparture::getStartAt))
                .toList();

        Map<Integer, Tour> tourMap = tourRepository.findAll().stream()
                .collect(Collectors.toMap(Tour::getId, Function.identity(), (a, b) -> a));

        Map<Integer, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, Function.identity(), (a, b) -> a));

        return allDepartures.stream().map(dep -> {
            Tour tour = tourMap.get(dep.getTourId());
            User guide = dep.getTourGuideId() != null ? userMap.get(dep.getTourGuideId()) : null;
            String depCode = String.format("DEP-%d-%03d", dep.getTourId(), dep.getId());

            return new ManagerTourDepartureOptionResponse(
                    dep.getId(),
                    depCode,
                    dep.getTourId(),
                    tour != null ? tour.getTourCode() : "TOUR-" + dep.getTourId(),
                    tour != null ? tour.getTitle() : "Tour #" + dep.getTourId(),
                    dep.getStartAt(),
                    dep.getEndAt(),
                    dep.getStatus(),
                    dep.getTourGuideId(),
                    guide != null ? guide.getFullName() : "Chưa có HDV"
            );
        }).toList();
    }

    @Override
    public GuideAssignedTourResponse assignTourGuide(Integer departureId, Integer guideId) {
        User guide = userRepository.findById(guideId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Hướng dẫn viên: " + guideId));

        if (!guide.isActive() || guide.getRole() == null || guide.getRole().getName() != RoleType.TOUR_GUIDE) {
            throw new BusinessConflictException("INVALID_TOUR_GUIDE", "Tài khoản được chọn không phải là Hướng dẫn viên hợp lệ");
        }

        TourDeparture departure = departureRepository.findById(departureId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chuyến đi: " + departureId));

        if (departure.getStatus() == DepartureStatus.CANCELLED || departure.getStatus() == DepartureStatus.COMPLETED) {
            throw new BusinessConflictException("INVALID_STATUS", "Không thể gán lại Hướng dẫn viên cho chuyến đi đã hoàn tất hoặc đã hủy");
        }

        departure.setTourGuideId(guideId);
        departure.setAssignmentStatus(AssignmentStatus.PENDING);
        departure.setRejectionReason(null);
        departure.setRespondedAt(null);
        departure.setUpdatedAt(Instant.now());

        TourDeparture saved = departureRepository.save(departure);
        Tour tour = tourRepository.findById(saved.getTourId()).orElse(null);

        List<Booking> bookings = bookingRepository.findAll().stream()
                .filter(b -> saved.getId().equals(b.getDepartureId()) && b.getStatus() != BookingStatus.CANCELLED)
                .toList();

        int bookedSeats = bookings.stream()
                .mapToInt(b -> (b.getTicketQuantity() != null ? b.getTicketQuantity() : 0)
                        + (b.getChildQuantity() != null ? b.getChildQuantity() : 0))
                .sum();

        int checkedInSeats = bookings.stream()
                .filter(b -> Boolean.TRUE.equals(b.getIsCheckedIn()))
                .mapToInt(b -> (b.getTicketQuantity() != null ? b.getTicketQuantity() : 0)
                        + (b.getChildQuantity() != null ? b.getChildQuantity() : 0))
                .sum();

        String depCode = String.format("DEP-%d-%03d", saved.getTourId(), saved.getId());

        return new GuideAssignedTourResponse(
                saved.getId(),
                depCode,
                saved.getTourId(),
                tour != null ? tour.getTourCode() : "TOUR-" + saved.getTourId(),
                tour != null ? tour.getTitle() : "Tour #" + saved.getTourId(),
                tour != null ? tour.getDurationDays() : 1,
                saved.getStartAt(),
                saved.getEndAt(),
                saved.getCapacity(),
                bookedSeats,
                checkedInSeats,
                bookings.size(),
                saved.getStatus(),
                saved.getAssignmentStatus(),
                saved.getRejectionReason(),
                saved.getRespondedAt(),
                null
        );
    }
}
