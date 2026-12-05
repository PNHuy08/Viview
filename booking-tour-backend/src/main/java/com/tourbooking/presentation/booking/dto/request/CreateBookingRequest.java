package com.tourbooking.presentation.booking.dto.request;

import jakarta.validation.constraints.*;

public record CreateBookingRequest(
        @NotNull(message = "tourDepartureId is required") Integer tourDepartureId,
        @NotNull(message = "childQuantity is required") @PositiveOrZero(message = "childQuantity must be greater than or equal to 0") Integer childQuantity,
        @NotNull(message = "ticketQuantity is required") @Positive(message = "ticketQuantity must be greater than 0") Integer ticketQuantity,
        @Size(max = 50, message = "voucherCode must not exceed 50 characters") String voucherCode) {

    @AssertTrue(message = "Số vé trẻ em không được vượt quá tổng số vé")
    public boolean isChildQuantityValid() {
        return childQuantity == null || ticketQuantity == null || childQuantity <= ticketQuantity;
    }
}
