package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.voucherusage.VoucherUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface JpaVoucherUsageRepository extends JpaRepository<VoucherUsage, Long> {
    Optional<VoucherUsage> findByBookingId(Integer bookingId);
    boolean existsByVoucherIdAndUserId(Integer voucherId, Integer userId);
    boolean existsByVoucherId(Integer id);
}