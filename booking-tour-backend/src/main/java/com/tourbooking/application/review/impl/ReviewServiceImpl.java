package com.tourbooking.application.review.impl;

import com.tourbooking.application.review.ReviewService;
import com.tourbooking.domain.booking.Booking;
import com.tourbooking.domain.review.Review;
import com.tourbooking.domain.review.ReviewStatus;
import com.tourbooking.domain.tour.Tour;
import com.tourbooking.domain.user.User;
import com.tourbooking.infrastructure.persistence.jpa.JpaBookingRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaReviewRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaTourRepository;
import com.tourbooking.infrastructure.persistence.jpa.JpaUserRepository;
import com.tourbooking.presentation.review.dto.request.CreateReviewRequest;
import com.tourbooking.presentation.review.dto.request.ReportReviewRequest;
import com.tourbooking.presentation.review.dto.request.UpdateReviewStatusRequest;
import com.tourbooking.presentation.review.dto.response.ReviewEligibilityResponse;
import com.tourbooking.presentation.review.dto.response.ReviewResponse;
import com.tourbooking.shared.exception.BusinessConflictException;
import com.tourbooking.shared.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ReviewServiceImpl implements ReviewService {

        private final JpaReviewRepository reviewRepository;
        private final JpaTourRepository tourRepository;
        private final JpaUserRepository userRepository;
        private final JpaBookingRepository bookingRepository;

        @Override
        @Transactional(readOnly = true)
        public List<ReviewResponse> getApprovedReviewsByTourId(Integer tourId) {
                return reviewRepository.findByTourIdAndStatusAndParentIsNull(tourId, ReviewStatus.APPROVED)
                                .stream()
                                .map(ReviewResponse::fromEntity)
                                .toList();
        }

        @Override
        @Transactional(readOnly = true)
        public List<ReviewResponse> getAllReviews(Integer rating, ReviewStatus status) {
                return getAllReviews(rating, status, null);
        }

        @Override
        @Transactional(readOnly = true)
        public List<ReviewResponse> getAllReviews(Integer rating, ReviewStatus status, Boolean isReported) {
                return reviewRepository.findAllByFilter(rating, status, isReported)
                                .stream()
                                .map(ReviewResponse::fromEntity)
                                .toList();
        }

        @Override
        @Transactional(readOnly = true)
        public ReviewEligibilityResponse checkReviewEligibility(Integer tourId, String currentUserEmail) {
                if (currentUserEmail == null || currentUserEmail.isBlank()) {
                        return ReviewEligibilityResponse.builder()
                                        .canReview(false)
                                        .eligibleBookingId(null)
                                        .reason("Vui lòng đăng nhập bằng tài khoản khách hàng để đánh giá chuyến đi.")
                                        .role(null)
                                        .build();
                }

                User user = userRepository.findByEmail(currentUserEmail).orElse(null);
                if (user == null) {
                        return ReviewEligibilityResponse.builder()
                                        .canReview(false)
                                        .eligibleBookingId(null)
                                        .reason("Không tìm thấy thông tin tài khoản.")
                                        .role(null)
                                        .build();
                }

                String role = (user.getRole() != null && user.getRole().getName() != null)
                                ? user.getRole().getName().name()
                                : "CUSTOMER";

                if ("ADMIN".equalsIgnoreCase(role) || "TOUR_MANAGER".equalsIgnoreCase(role)
                                || "TOUR_GUIDE".equalsIgnoreCase(role)) {
                        return ReviewEligibilityResponse.builder()
                                        .canReview(true)
                                        .eligibleBookingId(null)
                                        .reason("Tài khoản Quản lý Tour có quyền gửi phản hồi và nhận xét cho tour này.")
                                        .role(role)
                                        .build();
                }

                // Customer: Check completed booking
                List<Booking> completedBookings = bookingRepository.findCompletedBookingsByUserAndTour(user.getId(),
                                tourId);
                Booking unreviewedBooking = completedBookings.stream()
                                .filter(b -> reviewRepository.findByBookingId(b.getId()).isEmpty())
                                .findFirst()
                                .orElse(null);

                if (unreviewedBooking != null) {
                        return ReviewEligibilityResponse.builder()
                                        .canReview(true)
                                        .eligibleBookingId(unreviewedBooking.getId())
                                        .reason("Bạn đã hoàn thành chuyến đi (Mã đơn #" + unreviewedBooking.getId()
                                                        + "). Hãy chia sẻ trải nghiệm của bạn!")
                                        .role(role)
                                        .build();
                }

                // If no unreviewed completed booking, check why
                List<Booking> allUserTourBookings = bookingRepository.findBookingsByUserAndTour(user.getId(), tourId);
                if (allUserTourBookings.isEmpty()) {
                        return ReviewEligibilityResponse.builder()
                                        .canReview(false)
                                        .eligibleBookingId(null)
                                        .reason("Chỉ khách hàng đã đặt tour và hoàn thành chuyến đi (được Hướng dẫn viên xác nhận hoàn thành) mới có thể gửi đánh giá & bình luận.")
                                        .role(role)
                                        .build();
                }

                if (!completedBookings.isEmpty()) {
                        return ReviewEligibilityResponse.builder()
                                        .canReview(false)
                                        .eligibleBookingId(null)
                                        .reason("Bạn đã gửi đánh giá cho chuyến đi đã hoàn thành của mình rồi.")
                                        .role(role)
                                        .build();
                }

                return ReviewEligibilityResponse.builder()
                                .canReview(false)
                                .eligibleBookingId(null)
                                .reason("Chuyến đi của bạn chưa hoàn thành. Bạn chỉ có thể đánh giá sau khi chuyến đi kết thúc và được Hướng dẫn viên xác nhận hoàn thành.")
                                .role(role)
                                .build();
        }

        @Override
        public ReviewResponse createReview(CreateReviewRequest request, String currentUserEmail) {
                if (currentUserEmail == null || currentUserEmail.isBlank()) {
                        throw new BusinessConflictException("AUTH_REQUIRED", "Vui lòng đăng nhập để gửi đánh giá.");
                }

                Tour tour = tourRepository.findById(request.getTourId())
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Không tìm thấy tour: " + request.getTourId()));

                User user = userRepository.findByEmail(currentUserEmail)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Không tìm thấy người dùng với email: " + currentUserEmail));

                String role = (user.getRole() != null && user.getRole().getName() != null)
                                ? user.getRole().getName().name()
                                : "CUSTOMER";

                Booking booking = null;

                if ("CUSTOMER".equalsIgnoreCase(role)) {
                        List<Booking> completedBookings = bookingRepository
                                        .findCompletedBookingsByUserAndTour(user.getId(), tour.getId());
                        Booking eligibleBooking = completedBookings.stream()
                                        .filter(b -> reviewRepository.findByBookingId(b.getId()).isEmpty())
                                        .findFirst()
                                        .orElse(null);

                        if (eligibleBooking == null) {
                                throw new BusinessConflictException("REVIEW_NOT_ELIGIBLE",
                                                "Chỉ khách hàng đã đặt tour và hoàn thành chuyến đi (được Hướng dẫn viên xác nhận hoàn thành) mới có thể gửi đánh giá & bình luận.");
                        }
                        booking = eligibleBooking;
                }

                Review parentReview = null;
                if (request.getParentId() != null) {
                        parentReview = reviewRepository.findById(request.getParentId())
                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                        "Không tìm thấy đánh giá: " + request.getParentId()));
                        if (parentReview.getTour() != null && !parentReview.getTour().getId().equals(tour.getId())) {
                                throw new BusinessConflictException("INVALID_PARENT_REVIEW",
                                                "Bình luận cha không thuộc tour này.");
                        }
                }

                Review review = Review.builder()
                                .tour(tour)
                                .user(user)
                                .parent(parentReview)
                                .booking(booking)
                                .rating(request.getRating() != null ? request.getRating() : 5)
                                .content(request.getContent().trim())
                                .status(ReviewStatus.APPROVED)
                                .build();

                Review savedReview = reviewRepository.save(review);
                return ReviewResponse.fromEntity(savedReview);
        }

        @Override
        public ReviewResponse updateReviewStatus(Integer id, UpdateReviewStatusRequest request) {
                Review review = reviewRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đánh giá: " + id));

                review.setStatus(request.getStatus());
                Review updated = reviewRepository.save(review);
                return ReviewResponse.fromEntity(updated);
        }

        @Override
        public ReviewResponse updateStatus(Integer id, UpdateReviewStatusRequest request) {
                return updateReviewStatus(id, request);
        }

        @Override
        public ReviewResponse reportReview(Integer id, ReportReviewRequest request, String currentUserEmail) {
                Review review = reviewRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đánh giá: " + id));

                User user = null;
                if (currentUserEmail != null && !currentUserEmail.isBlank()) {
                        user = userRepository.findByEmail(currentUserEmail).orElse(null);
                }

                review.setIsReported(true);
                review.setReportReason(request != null && request.getReason() != null ? request.getReason().trim() : "Báo cáo vi phạm");
                review.setReportedBy(user);
                review.setReportedAt(java.time.Instant.now());

                Review updated = reviewRepository.save(review);
                return ReviewResponse.fromEntity(updated);
        }

        @Override
        public ReviewResponse dismissReport(Integer id) {
                Review review = reviewRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đánh giá: " + id));

                review.setIsReported(false);
                review.setReportReason(null);
                review.setReportedBy(null);
                review.setReportedAt(null);

                Review updated = reviewRepository.save(review);
                return ReviewResponse.fromEntity(updated);
        }

        @Override
        public void deleteReview(Integer id) {
                Review review = reviewRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đánh giá: " + id));
                reviewRepository.delete(review);
        }
}
