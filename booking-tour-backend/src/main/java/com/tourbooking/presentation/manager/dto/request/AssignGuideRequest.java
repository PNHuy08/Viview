package com.tourbooking.presentation.manager.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class AssignGuideRequest {
    @NotNull(message = "Vui lòng chọn hướng dẫn viên")
    private Integer tourGuideId;
}
