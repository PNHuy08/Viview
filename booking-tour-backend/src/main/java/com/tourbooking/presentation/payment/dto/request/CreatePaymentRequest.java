package com.tourbooking.presentation.payment.dto.request;

import jakarta.validation.constraints.*;

public record CreatePaymentRequest(@NotNull Integer bookingId, @Size(max = 50) String paymentMethod) {
}
