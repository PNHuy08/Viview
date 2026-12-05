package com.tourbooking.application.review;

import com.tourbooking.domain.review.ReviewStatus;
import com.tourbooking.presentation.review.dto.request.CreateReviewRequest;
import com.tourbooking.presentation.review.dto.request.ReportReviewRequest;
import com.tourbooking.presentation.review.dto.request.UpdateReviewStatusRequest;
import com.tourbooking.presentation.review.dto.response.ReviewEligibilityResponse;
import com.tourbooking.presentation.review.dto.response.ReviewResponse;

import java.util.List;

public interface ReviewService {

    List<ReviewResponse> getApprovedReviewsByTourId(Integer tourId);

    List<ReviewResponse> getAllReviews(Integer rating, ReviewStatus status);

    List<ReviewResponse> getAllReviews(Integer rating, ReviewStatus status, Boolean isReported);

    ReviewResponse createReview(CreateReviewRequest request, String currentUserEmail);

    ReviewResponse updateReviewStatus(Integer id, UpdateReviewStatusRequest request);

    ReviewResponse updateStatus(Integer id, UpdateReviewStatusRequest request);

    ReviewResponse reportReview(Integer id, ReportReviewRequest request, String currentUserEmail);

    ReviewResponse dismissReport(Integer id);

    void deleteReview(Integer id);

    ReviewEligibilityResponse checkReviewEligibility(Integer tourId, String currentUserEmail);
}
