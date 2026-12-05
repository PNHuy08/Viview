package com.tourbooking.domain.bill;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "bills")
@Getter
@Setter
@NoArgsConstructor
public class Bill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    @Column(name = "booking_id", nullable = false, unique = true)
    private Integer bookingId;
    @Column(name = "created_at")
    private Instant createdAt;
    private BigDecimal amount;
}
