package com.tourbooking.presentation.voucher.dto.response;

import com.tourbooking.domain.vourcher.VoucherType;

import java.math.BigDecimal;
import java.time.Instant;

public record CustomerVoucherResponse(
        Integer id,
        String voucherCode,
        VoucherType voucherType,
        BigDecimal discountValue,
        BigDecimal maxDiscount,
        BigDecimal minOrderAmount,
        Instant validFrom,
        Instant validTo,
        Integer usageLimit,
        Integer usedCount,
        Integer perUserLimit,   // BE cố định 1 lần/người
        Integer userUsedCount   // null nếu chưa đăng nhập
) {}