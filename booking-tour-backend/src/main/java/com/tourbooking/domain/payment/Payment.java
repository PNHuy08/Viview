package com.tourbooking.domain.payment;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "payments")
@Getter
@Setter
@NoArgsConstructor
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    @Column(name = "bill_id", nullable = false)
    private Integer billId;
    @Column(nullable = false)
    private BigDecimal amount;
    @Column(name = "transaction_code", unique = true)
    private String transactionCode;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentStatus status;
    @Column(name = "payment_method")
    private String paymentMethod;
    @Column(name = "created_at")
    private Instant createdAt;
    @Column(name = "paid_at")
    private Instant paidAt;

    public void markPaid(String paymentMethod) {
        if (status != PaymentStatus.PENDING)
            throw new IllegalStateException("Chỉ có thể thanh toán giao dịch đang chờ");
        status = PaymentStatus.PAID;
        this.paymentMethod = paymentMethod;
        paidAt = Instant.now();
    }

    public void markFailed() {
        if (this.status != PaymentStatus.PENDING) {
            throw new IllegalStateException("Chỉ có thể đánh dấu thất bại cho giao dịch đang chờ");
        }
        this.status = PaymentStatus.FAILED;
    }
}
