package com.tourbooking.application.review;

import com.tourbooking.application.review.impl.ReviewServiceImpl;
import com.tourbooking.domain.booking.Booking;
import com.tourbooking.domain.booking.BookingStatus;
import com.tourbooking.domain.review.Review;
import com.tourbooking.domain.review.ReviewStatus;
import com.tourbooking.domain.role.Role;
import com.tourbooking.domain.role.RoleType;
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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReviewServiceImplTest {

    @Mock
    private JpaReviewRepository reviewRepository;
    @Mock
    private JpaTourRepository tourRepository;
    @Mock
    private JpaUserRepository userRepository;
    @Mock
    private JpaBookingRepository bookingRepository;

    @InjectMocks
    private ReviewServiceImpl reviewService;

    private Tour sampleTour;
    private User sampleUser;
    private Review sampleReview;
    private Booking sampleBooking;

    @BeforeEach
    void setUp() {
        sampleTour = new Tour();
        sampleTour.setId(1);
        sampleTour.setTitle("Khám Phá Vịnh Hạ Long");

        Role customerRole = new Role();
        customerRole.setName(RoleType.CUSTOMER);

        sampleUser = new User();
        sampleUser.setId(10);
        sampleUser.setFullName("Trần Thị Mai");
        sampleUser.setEmail("mai.tran@gmail.com");
        sampleUser.setRole(customerRole);

        sampleBooking = new Booking();
        sampleBooking.setId(50);
        sampleBooking.setUserId(10);
        sampleBooking.setDepartureId(1);
        sampleBooking.setStatus(BookingStatus.COMPLETED);

        sampleReview = Review.builder()
                .id(100)
                .tour(sampleTour)
                .user(sampleUser)
                .booking(sampleBooking)
                .rating(5)
                .content("Tuyệt vời!")
                .status(ReviewStatus.APPROVED)
                .createdAt(Instant.now())
                .build();
    }

    @Test
    void getApprovedReviewsByTourId_returnsList() {
        when(reviewRepository.findByTourIdAndStatusAndParentIsNull(1, ReviewStatus.APPROVED))
                .thenReturn(List.of(sampleReview));

        List<ReviewResponse> result = reviewService.getApprovedReviewsByTourId(1);

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Tuyệt vời!", result.get(0).getContent());
        assertEquals("Trần Thị Mai", result.get(0).getUserName());
    }

    @Test
    void getAllReviews_filtersProperly() {
        when(reviewRepository.findAllByFilter(5, ReviewStatus.APPROVED, null))
                .thenReturn(List.of(sampleReview));

        List<ReviewResponse> result = reviewService.getAllReviews(5, ReviewStatus.APPROVED);

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(5, result.get(0).getRating());
    }

    @Test
    void reportReview_marksReviewAsReported() {
        when(reviewRepository.findById(100)).thenReturn(Optional.of(sampleReview));
        when(userRepository.findByEmail("manager@gmail.com")).thenReturn(Optional.of(sampleUser));
        when(reviewRepository.save(any(Review.class))).thenAnswer(invocation -> invocation.getArgument(0));

        com.tourbooking.presentation.review.dto.request.ReportReviewRequest request =
                new com.tourbooking.presentation.review.dto.request.ReportReviewRequest("Nội dung phản cảm");
        ReviewResponse response = reviewService.reportReview(100, request, "manager@gmail.com");

        assertNotNull(response);
        assertTrue(response.getIsReported());
        assertEquals("Nội dung phản cảm", response.getReportReason());
        verify(reviewRepository).save(sampleReview);
    }

    @Test
    void dismissReport_clearsReportedFlag() {
        sampleReview.setIsReported(true);
        sampleReview.setReportReason("Nội dung phản cảm");
        when(reviewRepository.findById(100)).thenReturn(Optional.of(sampleReview));
        when(reviewRepository.save(any(Review.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ReviewResponse response = reviewService.dismissReport(100);

        assertNotNull(response);
        assertFalse(response.getIsReported());
        assertNull(response.getReportReason());
        verify(reviewRepository).save(sampleReview);
    }

    @Test
    void createReview_savesAndReturnsReviewResponse_whenCompleted() {
        CreateReviewRequest request = new CreateReviewRequest(1, null, "Trần Thị Mai", 5, "Dịch vụ xuất sắc!");
        when(tourRepository.findById(1)).thenReturn(Optional.of(sampleTour));
        when(userRepository.findByEmail("mai.tran@gmail.com")).thenReturn(Optional.of(sampleUser));
        when(bookingRepository.findCompletedBookingsByUserAndTour(10, 1)).thenReturn(List.of(sampleBooking));
        when(reviewRepository.findByBookingId(50)).thenReturn(Optional.empty());

        when(reviewRepository.save(any(Review.class))).thenAnswer(invocation -> {
            Review r = invocation.getArgument(0);
            r.setId(101);
            return r;
        });

        ReviewResponse response = reviewService.createReview(request, "mai.tran@gmail.com");

        assertNotNull(response);
        assertEquals(101, response.getId());
        assertEquals("Dịch vụ xuất sắc!", response.getContent());
        assertEquals(ReviewStatus.APPROVED, response.getStatus());
        assertEquals(50, response.getBookingId());
        verify(reviewRepository).save(any(Review.class));
    }

    @Test
    void createReview_throwsException_whenNotCompleted() {
        CreateReviewRequest request = new CreateReviewRequest(1, null, "Trần Thị Mai", 5, "Dịch vụ xuất sắc!");
        when(tourRepository.findById(1)).thenReturn(Optional.of(sampleTour));
        when(userRepository.findByEmail("mai.tran@gmail.com")).thenReturn(Optional.of(sampleUser));
        when(bookingRepository.findCompletedBookingsByUserAndTour(10, 1)).thenReturn(List.of());

        assertThrows(BusinessConflictException.class, () ->
                reviewService.createReview(request, "mai.tran@gmail.com"));
        verify(reviewRepository, never()).save(any(Review.class));
    }

    @Test
    void checkReviewEligibility_returnsEligible_whenCompletedTourExists() {
        when(userRepository.findByEmail("mai.tran@gmail.com")).thenReturn(Optional.of(sampleUser));
        when(bookingRepository.findCompletedBookingsByUserAndTour(10, 1)).thenReturn(List.of(sampleBooking));
        when(reviewRepository.findByBookingId(50)).thenReturn(Optional.empty());

        ReviewEligibilityResponse response = reviewService.checkReviewEligibility(1, "mai.tran@gmail.com");

        assertTrue(response.isCanReview());
        assertEquals(50, response.getEligibleBookingId());
    }

    @Test
    void checkReviewEligibility_returnsIneligible_whenNoCompletedTour() {
        when(userRepository.findByEmail("mai.tran@gmail.com")).thenReturn(Optional.of(sampleUser));
        when(bookingRepository.findCompletedBookingsByUserAndTour(10, 1)).thenReturn(List.of());
        when(bookingRepository.findBookingsByUserAndTour(10, 1)).thenReturn(List.of());

        ReviewEligibilityResponse response = reviewService.checkReviewEligibility(1, "mai.tran@gmail.com");

        assertFalse(response.isCanReview());
        assertNull(response.getEligibleBookingId());
    }

    @Test
    void updateStatus_modifiesReviewStatus() {
        when(reviewRepository.findById(100)).thenReturn(Optional.of(sampleReview));
        when(reviewRepository.save(any(Review.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UpdateReviewStatusRequest request = new UpdateReviewStatusRequest(ReviewStatus.HIDDEN);
        ReviewResponse response = reviewService.updateStatus(100, request);

        assertNotNull(response);
        assertEquals(ReviewStatus.HIDDEN, response.getStatus());
        verify(reviewRepository).save(sampleReview);
    }

    @Test
    void deleteReview_callsRepositoryDelete() {
        when(reviewRepository.findById(100)).thenReturn(Optional.of(sampleReview));

        reviewService.deleteReview(100);

        verify(reviewRepository).delete(sampleReview);
    }
}
