package com.tourbooking.application.voucherusage;

import com.tourbooking.domain.voucherusage.VoucherUsage;

import java.math.BigDecimal;
import java.util.Optional;

public interface VoucherUsageService {
   boolean existsByVoucherIdAndUserId(Integer voucherId, Integer userId);
   boolean existsByVoucherId(Integer voucherId);
   VoucherUsage save(VoucherUsage voucherUsage);
   VoucherUsage getByBookingId(Integer bookingId);
   void save(Integer voucherId, Integer userId, Integer bookingId, BigDecimal discountAmount);
   void delete(VoucherUsage usage);
   Optional<VoucherUsage> findByBookingId(Integer bookingId);
}
