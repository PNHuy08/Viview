package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.review.Review;
import com.tourbooking.domain.review.ReviewStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JpaReviewRepository extends JpaRepository<Review, Integer>, JpaSpecificationExecutor<Review> {

    @Query("SELECT r FROM Review r JOIN FETCH r.user JOIN FETCH r.tour WHERE r.tour.id = :tourId AND r.status = :status AND r.parent IS NULL ORDER BY r.createdAt DESC")
    List<Review> findByTourIdAndStatusAndParentIsNull(@Param("tourId") Integer tourId,
            @Param("status") ReviewStatus status);

    @Query("SELECT r FROM Review r JOIN FETCH r.user JOIN FETCH r.tour WHERE r.tour.id = :tourId AND r.status = :status ORDER BY r.createdAt DESC")
    List<Review> findByTourIdAndStatus(@Param("tourId") Integer tourId, @Param("status") ReviewStatus status);

    @Query("SELECT r FROM Review r JOIN FETCH r.user JOIN FETCH r.tour LEFT JOIN FETCH r.reportedBy WHERE (:rating IS NULL OR r.rating = :rating) AND (:status IS NULL OR r.status = :status) AND (:isReported IS NULL OR r.isReported = :isReported) ORDER BY r.createdAt DESC")
    List<Review> findAllByFilter(@Param("rating") Integer rating, @Param("status") ReviewStatus status,
            @Param("isReported") Boolean isReported);

    boolean existsByTourId(Integer tourId);

    @Query("SELECT r FROM Review r WHERE r.booking.id = :bookingId")
    java.util.Optional<Review> findByBookingId(@Param("bookingId") Integer bookingId);
}
