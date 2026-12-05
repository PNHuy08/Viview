package com.tourbooking.presentation.admin.dto.request;

import jakarta.validation.constraints.NotNull;

public record UpdateUserActiveRequest(@NotNull Boolean active) {
}
