package com.tourbooking.presentation.review.dto.response;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewEligibilityResponse {
    private boolean canReview;
    private Integer eligibleBookingId;
    private String reason;
    private String role;
}
