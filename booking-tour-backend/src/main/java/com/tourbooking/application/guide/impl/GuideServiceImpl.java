package com.tourbooking.application.guide.impl;

import com.tourbooking.application.guide.GuideService;
import com.tourbooking.domain.booking.Booking;
import com.tourbooking.domain.booking.BookingStatus;
import com.tourbooking.domain.departure.AssignmentStatus;
import com.tourbooking.domain.departure.DepartureStatus;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.notification.Notification;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.domain.user.User;
import com.tourbooking.infrastructure.persistence.jpa.JpaBookingRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaNotificationRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourDepartureRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaUserRepository;
import com.tourbooking.presentation.guide.dto.request.CheckInRequest;
import com.tourbooking.presentation.guide.dto.response.DepartureParticipantsSummaryResponse;
import com.tourbooking.presentation.guide.dto.response.GuideDepartureResponse;
import com.tourbooking.presentation.guide.dto.response.ParticipantResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class GuideServiceImpl implements GuideService {

    private final JpaTourDepartureRepository departureRepository;
    private final JpaTourRepository tourRepository;
    private final JpaUserRepository userRepository;
    private final JpaBookingRepository bookingRepository;
    private final JpaNotificationRepository notificationRepository;

    private User getGuideByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thông tin Hướng dẫn viên"));
    }

    private TourDeparture getDepartureAndValidateGuide(Integer departureId, User guide) {
        TourDeparture departure = departureRepository.findById(departureId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chuyến đi: " + departureId));
        if (!guide.getId().equals(departure.getTourGuideId())) {
            throw new BusinessConflictException("ACCESS_DENIED", "Bạn không có quyền quản lý chuyến đi này");
        }
        return departure;
    }

    @Override
    @Transactional(readOnly = true)
    public List<GuideDepartureResponse> getMyDepartures(String currentUserEmail) {
        User guide = getGuideByEmail(currentUserEmail);

        List<TourDeparture> departures = departureRepository.findAll().stream()
                .filter(dep -> guide.getId().equals(dep.getTourGuideId()))
                .sorted((d1, d2) -> d2.getStartAt().compareTo(d1.getStartAt()))
                .toList();

        List<Integer> tourIds = departures.stream().map(TourDeparture::getTourId).distinct().toList();
        Map<Integer, Tour> tourMap = tourRepository.findAllById(tourIds).stream()
                .collect(Collectors.toMap(Tour::getId, Function.identity()));

        return departures.stream().map(dep -> {
            Tour tour = tourMap.get(dep.getTourId());
            int bookedSeats = bookingRepository.countReservedSeats(dep.getId());
            return GuideDepartureResponse.from(dep, tour, bookedSeats);
        }).toList();
    }

    @Override
    public GuideDepartureResponse acceptDeparture(Integer departureId, String currentUserEmail) {
        User guide = getGuideByEmail(currentUserEmail);
        TourDeparture departure = getDepartureAndValidateGuide(departureId, guide);

        departure.setAssignmentStatus(AssignmentStatus.ACCEPTED);
        departure.setRespondedAt(Instant.now());
        departure.setUpdatedAt(Instant.now());
        TourDeparture saved = departureRepository.save(departure);

        Tour tour = tourRepository.findById(saved.getTourId()).orElse(null);
        int bookedSeats = bookingRepository.countReservedSeats(saved.getId());
        return GuideDepartureResponse.from(saved, tour, bookedSeats);
    }

    @Override
    public GuideDepartureResponse rejectDeparture(Integer departureId, String reason, String currentUserEmail) {
        User guide = getGuideByEmail(currentUserEmail);
        TourDeparture departure = getDepartureAndValidateGuide(departureId, guide);

        departure.setAssignmentStatus(AssignmentStatus.REJECTED);
        departure.setRejectionReason(reason);
        departure.setRespondedAt(Instant.now());
        departure.setUpdatedAt(Instant.now());
        TourDeparture saved = departureRepository.save(departure);

        Tour tour = tourRepository.findById(saved.getTourId()).orElse(null);
        int bookedSeats = bookingRepository.countReservedSeats(saved.getId());
        return GuideDepartureResponse.from(saved, tour, bookedSeats);
    }

    @Override
    public GuideDepartureResponse startDeparture(Integer departureId, String currentUserEmail) {
        User guide = getGuideByEmail(currentUserEmail);
        TourDeparture departure = getDepartureAndValidateGuide(departureId, guide);

        if (departure.getStatus() == DepartureStatus.CANCELLED || departure.getStatus() == DepartureStatus.COMPLETED) {
            throw new BusinessConflictException("INVALID_STATUS", "Không thể bắt đầu chuyến đi ở trạng thái hiện tại");
        }

        departure.setStatus(DepartureStatus.IN_PROGRESS);
        departure.setUpdatedAt(Instant.now());
        TourDeparture updated = departureRepository.save(departure);

        Tour tour = tourRepository.findById(departure.getTourId()).orElse(null);
        int bookedSeats = bookingRepository.countReservedSeats(departure.getId());
        return GuideDepartureResponse.from(updated, tour, bookedSeats);
    }

    @Override
    public GuideDepartureResponse completeDeparture(Integer departureId, String currentUserEmail) {
        User guide = getGuideByEmail(currentUserEmail);
        TourDeparture departure = getDepartureAndValidateGuide(departureId, guide);

        if (departure.getStatus() == DepartureStatus.CANCELLED) {
            throw new BusinessConflictException("DEPARTURE_CANCELLED", "Chuyến đi đã bị hủy");
        }

        departure.setStatus(DepartureStatus.COMPLETED);
        departure.setUpdatedAt(Instant.now());
        TourDeparture updated = departureRepository.save(departure);

        Tour tour = tourRepository.findById(departure.getTourId()).orElse(null);
        String tourTitle = (tour != null) ? tour.getTitle() : "Chuyến đi";

        List<Booking> bookings = bookingRepository.findAll().stream()
                .filter(b -> departureId.equals(b.getDepartureId()) && b.getStatus() == BookingStatus.CONFIRMED)
                .toList();

        for (Booking booking : bookings) {
            booking.setStatus(BookingStatus.COMPLETED);
            bookingRepository.save(booking);

            Notification notification = new Notification(
                    booking.getUserId(),
                    booking.getId(),
                    "Chuyến đi đã hoàn tất - Hãy đánh giá trải nghiệm!",
                    "Chuyến du lịch '" + tourTitle
                            + "' vừa kết thúc tốt đẹp. Hãy chia sẻ cảm nhận và đánh giá chuyến đi nhé!");
            notificationRepository.save(notification);
        }

        int bookedSeats = bookingRepository.countReservedSeats(departure.getId());
        return GuideDepartureResponse.from(updated, tour, bookedSeats);
    }

    @Override
    @Transactional(readOnly = true)
    public DepartureParticipantsSummaryResponse getDepartureParticipants(Integer departureId, String currentUserEmail) {
        User guide = getGuideByEmail(currentUserEmail);
        getDepartureAndValidateGuide(departureId, guide);

        List<Booking> bookings = bookingRepository.findAll().stream()
                .filter(b -> departureId.equals(b.getDepartureId()) && b.getStatus() != BookingStatus.CANCELLED)
                .toList();

        List<Integer> userIds = bookings.stream().map(Booking::getUserId).distinct().toList();
        Map<Integer, User> userMap = userRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(User::getId, Function.identity()));

        int totalSeatsReserved = 0;
        int totalCheckedInSeats = 0;

        List<ParticipantResponse> participants = new java.util.ArrayList<>();
        for (Booking b : bookings) {
            User user = userMap.get(b.getUserId());
            int seats = (b.getTicketQuantity() != null ? b.getTicketQuantity() : 0) +
                    (b.getChildQuantity() != null ? b.getChildQuantity() : 0);

            totalSeatsReserved += seats;
            if (Boolean.TRUE.equals(b.getIsCheckedIn())) {
                totalCheckedInSeats += seats;
            }

            participants.add(new ParticipantResponse(
                    b.getId(),
                    b.getUserId(),
                    user != null ? user.getFullName() : "Khách hàng #" + b.getUserId(),
                    user != null ? user.getPhone() : "",
                    user != null ? user.getEmail() : "",
                    b.getTicketQuantity(),
                    b.getChildQuantity(),
                    seats,
                    Boolean.TRUE.equals(b.getIsCheckedIn()),
                    b.getCheckedInAt(),
                    b.getCheckinNote(),
                    b.getStatus().name()));
        }

        return new DepartureParticipantsSummaryResponse(
                departureId,
                bookings.size(),
                totalSeatsReserved,
                totalCheckedInSeats,
                participants);
    }

    @Override
    public ParticipantResponse updateCheckInStatus(Integer departureId, Integer bookingId, CheckInRequest request,
            String currentUserEmail) {
        User guide = getGuideByEmail(currentUserEmail);
        getDepartureAndValidateGuide(departureId, guide);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thông tin đặt chỗ: " + bookingId));

        if (!departureId.equals(booking.getDepartureId())) {
            throw new BusinessConflictException("INVALID_BOOKING", "Đơn đặt chỗ không thuộc chuyến đi này");
        }

        booking.setIsCheckedIn(request.getIsCheckedIn());
        booking.setCheckedInAt(Boolean.TRUE.equals(request.getIsCheckedIn()) ? Instant.now() : null);
        if (request.getNote() != null) {
            booking.setCheckinNote(request.getNote());
        }
        Booking saved = bookingRepository.save(booking);
        User user = userRepository.findById(saved.getUserId()).orElse(null);

        int seats = (saved.getTicketQuantity() != null ? saved.getTicketQuantity() : 0) +
                (saved.getChildQuantity() != null ? saved.getChildQuantity() : 0);

        return new ParticipantResponse(
                saved.getId(),
                saved.getUserId(),
                user != null ? user.getFullName() : "Khách hàng #" + saved.getUserId(),
                user != null ? user.getPhone() : "",
                user != null ? user.getEmail() : "",
                saved.getTicketQuantity(),
                saved.getChildQuantity(),
                seats,
                Boolean.TRUE.equals(saved.getIsCheckedIn()),
                saved.getCheckedInAt(),
                saved.getCheckinNote(),
                saved.getStatus().name());
    }
}