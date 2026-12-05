package com.tourbooking.presentation.guide.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CheckInRequest {
    @NotNull(message = "Trạng thái check-in không được null")
    private Boolean isCheckedIn;

    private String note;
}