package com.tourbooking.presentation.voucher.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record VoucherApplyRequest(@NotBlank String voucherCode,
                                  @NotNull Integer tourId,
                                  @NotNull @DecimalMin("0.0") BigDecimal amount) {

}
