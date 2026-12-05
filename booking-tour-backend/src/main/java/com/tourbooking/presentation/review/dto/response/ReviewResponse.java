package com.tourbooking.presentation.review.dto.response;

import com.tourbooking.domain.review.Review;
import com.tourbooking.domain.review.ReviewStatus;
import lombok.*;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewResponse {

        private Integer id;
        private Integer parentId;
        private Integer tourId;
        private String tourTitle;
        private Integer userId;
        private String userName;
        private String userEmail;
        private Integer bookingId;
        private Integer rating;
        private String content;
        private Boolean isReported;
        private String reportReason;
        private String reportedByName;
        private Instant reportedAt;
        private ReviewStatus status;
        private Instant createdAt;
        private String userRole;
        private java.util.List<ReviewResponse> replies;

        public static ReviewResponse fromEntity(Review review) {
                String roleStr = (review.getUser() != null && review.getUser().getRole() != null)
                                ? review.getUser().getRole().getName().name()
                                : "CUSTOMER";

                java.util.List<ReviewResponse> replyList = (review.getReplies() != null
                                && !review.getReplies().isEmpty())
                                                ? review.getReplies().stream()
                                                                .filter(rep -> rep.getStatus() == ReviewStatus.APPROVED)
                                                                .map(ReviewResponse::fromChildEntity)
                                                                .toList()
                                                : java.util.Collections.emptyList();

                return ReviewResponse.builder()
                                .id(review.getId())
                                .parentId(review.getParent() != null ? review.getParent().getId() : null)
                                .tourId(review.getTour() != null ? review.getTour().getId() : null)
                                .tourTitle(review.getTour() != null ? review.getTour().getTitle() : null)
                                .userId(review.getUser() != null ? review.getUser().getId() : null)
                                .userName(review.getUser() != null ? review.getUser().getFullName() : null)
                                .userEmail(review.getUser() != null ? review.getUser().getEmail() : null)
                                .bookingId(review.getBooking() != null ? review.getBooking().getId() : null)
                                .rating(review.getRating())
                                .content(review.getContent())
                                .isReported(review.getIsReported() != null ? review.getIsReported() : false)
                                .reportReason(review.getReportReason())
                                .reportedByName(review.getReportedBy() != null ? review.getReportedBy().getFullName()
                                                : null)
                                .reportedAt(review.getReportedAt())
                                .status(review.getStatus())
                                .createdAt(review.getCreatedAt())
                                .userRole(roleStr)
                                .replies(replyList)
                                .build();
        }

        private static ReviewResponse fromChildEntity(Review review) {
                String roleStr = (review.getUser() != null && review.getUser().getRole() != null)
                                ? review.getUser().getRole().getName().name()
                                : "CUSTOMER";

                return ReviewResponse.builder()
                                .id(review.getId())
                                .parentId(review.getParent() != null ? review.getParent().getId() : null)
                                .tourId(review.getTour() != null ? review.getTour().getId() : null)
                                .tourTitle(review.getTour() != null ? review.getTour().getTitle() : null)
                                .userId(review.getUser() != null ? review.getUser().getId() : null)
                                .userName(review.getUser() != null ? review.getUser().getFullName() : null)
                                .userEmail(review.getUser() != null ? review.getUser().getEmail() : null)
                                .bookingId(review.getBooking() != null ? review.getBooking().getId() : null)
                                .rating(review.getRating())
                                .content(review.getContent())
                                .status(review.getStatus())
                                .createdAt(review.getCreatedAt())
                                .userRole(roleStr)
                                .replies(java.util.Collections.emptyList())
                                .build();
        }
}
