package com.tourbooking.presentation.voucher.dto.request;

import com.tourbooking.domain.vourcher.VoucherType;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

public record VoucherCreateRequest(
        @NotBlank @Size(max = 50) String voucherCode,
        @NotNull Integer tourId,
        @NotNull VoucherType voucherType,
        @NotNull @DecimalMin(value = "0.0", inclusive = false)  BigDecimal discountValue,
        @DecimalMin("0.0") BigDecimal maxDiscount,       // null = không giới hạn mức giảm
        @DecimalMin("0.0") BigDecimal minOrderAmount,    // null = không yêu cầu đơn tối thiểu
        @NotNull Instant validFrom,
        @NotNull Instant validTo,
        @Min(1) Integer usageLimit                       // null = không giới hạn lượt dùng
) {}