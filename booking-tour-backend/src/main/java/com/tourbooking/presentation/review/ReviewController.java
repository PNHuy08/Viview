package com.tourbooking.presentation.review;

import com.tourbooking.application.review.ReviewService;
import com.tourbooking.domain.review.ReviewStatus;
import com.tourbooking.presentation.review.dto.request.CreateReviewRequest;
import com.tourbooking.presentation.review.dto.request.ReportReviewRequest;
import com.tourbooking.presentation.review.dto.request.UpdateReviewStatusRequest;
import com.tourbooking.presentation.review.dto.response.ReviewEligibilityResponse;
import com.tourbooking.presentation.review.dto.response.ReviewResponse;
import com.tourbooking.shared.api.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    /**
     * Public endpoint to get all approved reviews for a specific tour
     */
    @GetMapping("/api/tours/{tourId}/reviews")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getApprovedReviewsByTour(@PathVariable Integer tourId) {
        List<ReviewResponse> reviews = reviewService.getApprovedReviewsByTourId(tourId);
        return ResponseEntity
                .ok(ApiResponse.success(200, "REVIEWS_FETCHED", "Approved reviews retrieved successfully", reviews));
    }

    /**
     * Check if current user is eligible to review this tour
     */
    @GetMapping("/api/tours/{tourId}/review-eligibility")
    public ResponseEntity<ApiResponse<ReviewEligibilityResponse>> checkEligibility(
            @PathVariable Integer tourId,
            Authentication authentication) {
        String currentUserEmail = (authentication != null) ? authentication.getName() : null;
        ReviewEligibilityResponse eligibility = reviewService.checkReviewEligibility(tourId, currentUserEmail);
        return ResponseEntity
                .ok(ApiResponse.success(200, "ELIGIBILITY_CHECKED", "Eligibility status retrieved", eligibility));
    }

    /**
     * Customer endpoint to submit a review for a tour
     */
    @PostMapping("/api/reviews")
    public ResponseEntity<ApiResponse<ReviewResponse>> createReview(
            @Valid @RequestBody CreateReviewRequest request,
            Authentication authentication) {
        String currentUserEmail = (authentication != null) ? authentication.getName() : null;
        ReviewResponse created = reviewService.createReview(request, currentUserEmail);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(201, "REVIEW_CREATED", "Review created successfully", created));
    }

    /**
     * Manager endpoint to list all reviews with optional filters (rating, status, isReported)
     */
    @GetMapping("/api/manager/reviews")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getAllReviewsForAdmin(
            @RequestParam(required = false) Integer rating,
            @RequestParam(required = false) ReviewStatus status,
            @RequestParam(required = false) Boolean isReported) {
        List<ReviewResponse> reviews = reviewService.getAllReviews(rating, status, isReported);
        return ResponseEntity
                .ok(ApiResponse.success(200, "ADMIN_REVIEWS_FETCHED", "All reviews retrieved successfully", reviews));
    }

    /**
     * Manager endpoint to toggle/update review status (APPROVED, HIDDEN)
     */
    @PatchMapping("/api/manager/reviews/{id}/status")
    public ResponseEntity<ApiResponse<ReviewResponse>> updateReviewStatus(
            @PathVariable Integer id,
            @Valid @RequestBody UpdateReviewStatusRequest request) {
        ReviewResponse updated = reviewService.updateReviewStatus(id, request);
        return ResponseEntity
                .ok(ApiResponse.success(200, "REVIEW_STATUS_UPDATED", "Review status updated successfully", updated));
    }

    /**
     * Manager endpoint to delete a review
     */
    @DeleteMapping("/api/manager/reviews/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteReview(@PathVariable Integer id) {
        reviewService.deleteReview(id);
        return ResponseEntity.ok(ApiResponse.success(200, "REVIEW_DELETED", "Review deleted successfully", null));
    }

    // Manager hoặc Admin gửi báo cáo vi phạm
    @PostMapping("/api/manager/reviews/{id}/report")
    public ResponseEntity<ApiResponse<ReviewResponse>> reportReview(
            @PathVariable Integer id,
            @Valid @RequestBody ReportReviewRequest request,
            Authentication authentication) {
        String currentUserEmail = (authentication != null) ? authentication.getName() : null;
        ReviewResponse response = reviewService.reportReview(id, request, currentUserEmail);
        return ResponseEntity
                .ok(ApiResponse.success(200, "REVIEW_REPORTED", "Đã gửi báo cáo đánh giá vi phạm", response));
    }

    // Admin bác bỏ báo cáo (xác nhận đánh giá hợp lệ)
    @PostMapping({"/api/manager/reviews/{id}/dismiss-report", "/api/admin/reviews/{id}/dismiss-report"})
    public ResponseEntity<ApiResponse<ReviewResponse>> dismissReport(@PathVariable Integer id) {
        ReviewResponse response = reviewService.dismissReport(id);
        return ResponseEntity.ok(ApiResponse.success(200, "REPORT_DISMISSED", "Đã bác bỏ báo cáo vi phạm", response));
    }
}
