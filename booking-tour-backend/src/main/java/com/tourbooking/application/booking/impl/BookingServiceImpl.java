package com.tourbooking.application.booking.impl;

import com.tourbooking.application.bill.BillService;
import com.tourbooking.application.booking.BookingService;
import com.tourbooking.application.booking.DepartureCapacityService;
import com.tourbooking.application.payment.PaymentService;
import com.tourbooking.application.tour.TourService;
import com.tourbooking.application.voucher.VoucherService;
import com.tourbooking.domain.booking.*;
import com.tourbooking.domain.departure.TourDeparture;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.infrastructure.persistence.jpa.JpaBookingRepository;
import com.tourbooking.presentation.booking.dto.request.CreateBookingRequest;
import com.tourbooking.presentation.booking.dto.response.BookingResponse;
import com.tourbooking.presentation.voucher.dto.response.VoucherApplyResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingServiceImpl implements BookingService {

    private final JpaBookingRepository repo;
    private final TourService tours;
    private final BillService bills;
    private final DepartureCapacityService capacity;
    private final @Lazy PaymentService paymentService;
    private final VoucherService voucherService;

    @Override
    public int occupiedCapacity(Integer departureId) {
        return repo.countReservedSeats(departureId);
    }

    @Transactional
    @Override
    public BookingResponse create(Integer userId, CreateBookingRequest r) {
        if (r.ticketQuantity() <= 0) {
            throw new IllegalArgumentException("Số lượng vé phải lớn hơn 0");
        }

        if (r.childQuantity() < 0 || r.childQuantity() > r.ticketQuantity()) {
            throw new IllegalArgumentException(
                    "Số vé trẻ em phải từ 0 đến tổng số vé");
        }

        TourDeparture departure = tours.getOpenDeparture(r.tourDepartureId());

        if (!capacity.hasCapacity(
                departure,
                r.ticketQuantity(),
                r.childQuantity())) {
            throw new BusinessConflictException(
                    "DEPARTURE_FULL",
                    "Chuyến khởi hành không còn đủ chỗ");
        }

        Tour tour = tours.getCustomerTour(departure.getTourId());

        // Giá gốc tính ở server, không tin số tiền từ FE
        BigDecimal originalPrice = tour.getPrice()
                .multiply(BigDecimal.valueOf(r.ticketQuantity()));

        // Có voucher thì kiểm tra và tính lại giảm giá ở server
        VoucherApplyResponse voucher = null;
        BigDecimal discount = BigDecimal.ZERO;
        if (r.voucherCode() != null && !r.voucherCode().isBlank()) {
            voucher = voucherService.calculate(
                    r.voucherCode(), tour.getId(), originalPrice, userId);
            discount = voucher.discountAmount();
        }

        BigDecimal total = originalPrice.subtract(discount);

        Booking booking = new Booking();
        booking.setUserId(userId);
        booking.setDepartureId(departure.getId());
        booking.setBookedAt(Instant.now());
        booking.setTicketQuantity(r.ticketQuantity());
        booking.setChildQuantity(r.childQuantity());
        booking.setTotalPrice(total);
        booking.setStatus(BookingStatus.PENDING_PAYMENT);

        booking = repo.save(booking);

        // Ghi usage và trừ lượt cùng transaction: lỗi thì booking rollback theo
        if (voucher != null) {
            voucherService.redeem(voucher.voucherId(), userId, booking.getId(), discount);
        }

        bills.create(booking.getId(), total);

        return BookingResponse.from(booking, departure.getId());
    }


    @Transactional(readOnly = true)
    @Override
    public Booking getOwned(Integer id, Integer uid) {
        return repo.findByIdAndUserId(id, uid)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Không tìm thấy booking"));
    }

    @Transactional(readOnly = true)
    @Override
    public List<BookingResponse> listOwned(Integer uid) {
        return repo.findAllByUserIdOrderByBookedAtDesc(uid)
                .stream()
                .map(b -> BookingResponse.from(
                        b,
                        b.getDepartureId()))
                .toList();
    }

    @Override
    @Transactional
    public BookingResponse cancel(Integer id, Integer uid) {
        Booking booking = getOwned(id, uid);

        try {
            booking.cancel();
        } catch (IllegalStateException exception) {
            throw new BusinessConflictException(
                    "BOOKING_STATE_CONFLICT",
                    exception.getMessage());
        }

        repo.save(booking);

        voucherService.release(id);

        try {
            System.out.println(">>>REFUND");
            paymentService.refundByBooking(id, uid);
        } catch (Exception e) {
            System.out.println(
                    "Refund failed for booking {}" + " " + id + " " + e);
        }

        return BookingResponse.from(
                booking,
                booking.getDepartureId());
    }


    @Override
    @Transactional
    public BookingResponse confirm(Integer id, Integer uid) {
        Booking booking = getOwned(id, uid);

        try {
            booking.confirmAfterPayment();
        } catch (IllegalStateException exception) {
            throw new BusinessConflictException(
                    "BOOKING_STATE_CONFLICT",
                    exception.getMessage());
        }

        return BookingResponse.from(
                repo.save(booking),
                booking.getDepartureId());
    }

    @Override
    @Transactional
    public BookingResponse confirmBySystem(Integer id) {
        Booking booking = repo.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy booking: " + id));

        try {
            booking.confirmAfterPayment();
        } catch (IllegalStateException exception) {
            throw new BusinessConflictException(
                    "BOOKING_STATE_CONFLICT",
                    exception.getMessage());
        }

        return BookingResponse.from(
                repo.save(booking),
                booking.getDepartureId());
    }
}