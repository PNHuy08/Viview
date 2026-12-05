package com.tourbooking.domain.booking;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "bookings")
@Getter
@Setter
@NoArgsConstructor
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    @Column(name = "user_id", nullable = false)
    private Integer userId;
    @Column(name = "tour_departure_id", nullable = false)
    private Integer departureId;
    @Column(name = "booked_at", nullable = false)
    private Instant bookedAt;
    @Column(name = "child_quantity", nullable = false)
    private Integer childQuantity;
    @Column(name = "ticket_quantity", nullable = false)
    private Integer ticketQuantity;
    @Column(name = "total_price", nullable = false)
    private BigDecimal totalPrice;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BookingStatus status;
    @Column(name = "is_checked_in", nullable = false)
    private Boolean isCheckedIn = false;
    @Column(name = "checked_in_at")
    private Instant checkedInAt;
    @Column(name = "checkin_note")
    private String checkinNote;

    public void confirmAfterPayment() {
        if (status != BookingStatus.PENDING_PAYMENT)
            throw new IllegalStateException("Chỉ có thể xác nhận booking đang chờ xử lý");
        status = BookingStatus.CONFIRMED;
    }

    public void cancel() {
        if (status != BookingStatus.PENDING_PAYMENT && status != BookingStatus.CONFIRMED)
            throw new IllegalStateException("Chỉ có thể hủy booking đang chờ hoặc đã xác nhận");
        status = BookingStatus.CANCELLED;
    }
}
