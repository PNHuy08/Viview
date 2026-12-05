package com.tourbooking.application.voucherusage.impl;

import com.tourbooking.application.voucher.VoucherService;
import com.tourbooking.application.voucherusage.VoucherUsageService;
import com.tourbooking.domain.voucherusage.VoucherUsage;
import com.tourbooking.infrastructure.persistence.jpa.JpaVoucherUsageRepository;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class VoucherUsageImpl implements VoucherUsageService {
    private final JpaVoucherUsageRepository jpaVoucherUsageRepository;
    @Override
    public boolean existsByVoucherIdAndUserId(Integer voucherId, Integer userId) {
        return this.jpaVoucherUsageRepository.existsByVoucherIdAndUserId(voucherId,userId);
    }

    @Override
    public boolean existsByVoucherId(Integer voucherId) {
        return jpaVoucherUsageRepository.existsByVoucherId(voucherId);
    }

    @Override
    public VoucherUsage save(VoucherUsage voucherUsage) {
        return this.jpaVoucherUsageRepository.save(voucherUsage);
    }

    @Override
    public VoucherUsage getByBookingId(Integer bookingId) {
        return this.jpaVoucherUsageRepository.findByBookingId(bookingId).orElseThrow(() -> new ResourceNotFoundException("Not found Voucher usage"));
    }

    @Override
    public void save(Integer voucherId, Integer userId, Integer bookingId, BigDecimal discountAmount) {
        jpaVoucherUsageRepository.saveAndFlush(VoucherUsage.builder()
                .voucherId(voucherId)
                .userId(userId)
                .bookingId(bookingId)
                .discountAmount(discountAmount)
                .build());
    }


    @Override
    public void delete(VoucherUsage usage) {
        jpaVoucherUsageRepository.delete(usage);
    }

    @Override
    public Optional<VoucherUsage> findByBookingId(Integer bookingId) {
        return jpaVoucherUsageRepository.findByBookingId(bookingId);
    }

}
