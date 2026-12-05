package com.tourbooking.presentation.voucher.dto.response;


import com.tourbooking.domain.vourcher.Voucher;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;

public record VoucherResponse(
        Integer id,
        String voucherCode,
        Integer tourId,
        String tourName,
        BigDecimal discountPercent,
        BigDecimal maxDiscount,
        BigDecimal minOrderAmount,
        Instant validFrom,
        Instant validTo,
        Integer usageLimit,
        Integer usedCount,
        Boolean isActive
) {
    public static VoucherResponse from(Voucher v, String tourName) {
        return new VoucherResponse(
                v.getId(),
                v.getVoucherCode(),
                v.getTourId(),
                tourName,
                v.getDiscountValue(),
                v.getMaxDiscount(),
                v.getMinOrderAmount(),
                v.getValidFrom(),
                v.getValidTo(),
                v.getUsageLimit(),
                v.getUsedCount(),
                v.getIsActive()
        );
    }
}