package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.payment.Payment;
import com.tourbooking.domain.payment.PaymentStatus;
import com.tourbooking.presentation.payment.dto.response.PaymentAdminRowResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.*;

public interface JpaPaymentRepository extends JpaRepository<Payment, Integer> {
    Optional<Payment> findByIdAndBillId(Integer id, Integer billId);
    Optional<Payment> findByTransactionCode(String transactionCode);
    Optional<Payment> findByBillId(Integer billId);

    @Query("""
    select new com.tourbooking.presentation.payment.dto.response.PaymentAdminRowResponse(
          p.id, p.transactionCode, bk.id, u.fullName, t.title,
                p.amount, p.paymentMethod, p.status, p.createdAt
    )
    from Payment p
    join Bill b on b.id = p.billId
    join Booking bk on b.bookingId = bk.id
    join TourDeparture tp on bk.departureId = tp.id
    join User u on u.id = bk.userId
    join Tour t on t.id = tp.tourId
    where (:status is null or p.status = :status)
    and (:method is null or p.paymentMethod = :method)
    order by p.createdAt desc
    """)
    Page<PaymentAdminRowResponse> getPayments(@Param("status") PaymentStatus status,
                                         @Param("method") String method,
                                         Pageable pageable);

    long countByStatus(PaymentStatus status);
}
