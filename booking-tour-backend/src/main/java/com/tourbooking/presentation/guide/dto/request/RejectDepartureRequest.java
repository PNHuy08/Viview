package com.tourbooking.presentation.guide.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RejectDepartureRequest {
    @NotBlank(message = "Lý do từ chối không được để trống")
    private String reason;
}