package com.tourbooking.presentation.voucher.dto.response;

import java.math.BigDecimal;

public record VoucherApplyResponse(
        Integer voucherId,
        String voucherCode,
        BigDecimal subtotal,
        BigDecimal discountAmount,
        BigDecimal finalAmount
) {}