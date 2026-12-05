package com.tourbooking.presentation.review.dto.request;

import com.tourbooking.domain.review.ReviewStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateReviewStatusRequest {

    @NotNull(message = "Vui lòng chọn trạng thái")
    private ReviewStatus status;
}
