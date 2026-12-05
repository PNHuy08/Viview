"use client";

import { useEffect, useState, useCallback, type FormEvent } from "react";
import type { Tour } from "../types/tour";
import type {
  Review,
  ReviewEligibility,
} from "@/features/reviews/types/review";
import { reviewService } from "@/features/reviews/services/reviewService";
import { authSession } from "@/lib/auth/session";
import { authService } from "@/features/auth/services/authService";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { ReviewSectionHeader } from "./tour-reviews/ReviewSectionHeader";
import { ReviewEligibilityBanner } from "./tour-reviews/ReviewEligibilityBanner";
import { ReviewSuccessBanner } from "./tour-reviews/ReviewSuccessBanner";
import { ReviewList } from "./tour-reviews/ReviewList";
import { ReviewFormModal } from "./tour-reviews/ReviewFormModal";

interface TourReviewsSectionProps {
  tour: Tour;
}

export default function TourReviewsSection({
  tour,
}: TourReviewsSectionProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [eligibilityLoading, setEligibilityLoading] = useState(true);
  const [eligibility, setEligibility] =
    useState<ReviewEligibility | null>(null);
  const [currentUser, setCurrentUser] = useState(() => authSession.user());

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [replyingToReview, setReplyingToReview] = useState<Review | null>(
    null,
  );
  const [newRating, setNewRating] = useState(5);
  const [newAuthor, setNewAuthor] = useState("");
  const [newContent, setNewContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");

  const canCustomerCreateReview = authSession.hasPermission(
    PERMISSIONS.REVIEW_CREATE_OWN,
  );

  const canManagerCreateReview = authSession.hasPermission(
    PERMISSIONS.REVIEW_CREATE,
  );

  const canReviewCreateAction = Boolean(
    currentUser && (canManagerCreateReview || eligibility?.canReview)
  );

  const isManagerReviewAction = currentUser
    ? canManagerCreateReview
    : false;

  const isManagerOrAdmin = isManagerReviewAction;

  const loadReviews = useCallback(async () => {
    if (!tour?.id) {
      return;
    }

    try {
      setLoading(true);

      const data = await reviewService.getTourReviews(tour.id);
      setReviews(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi khi tải danh sách đánh giá:", err);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [tour?.id]);

  const loadEligibility = useCallback(async () => {
    if (!tour?.id) {
      return;
    }

    try {
      setEligibilityLoading(true);

      const res = await reviewService.checkEligibility(tour.id);
      setEligibility(res);
    } catch (err) {
      console.error("Lỗi khi kiểm tra điều kiện đánh giá:", err);
      setEligibility(null);
    } finally {
      setEligibilityLoading(false);
    }
  }, [tour?.id]);

  useEffect(() => {
    setIsMounted(true);

    const user = authSession.user();
    setCurrentUser(user);

    void loadReviews();
    void loadEligibility();

    // Sync latest user profile from server
    // if (authSession.isAuthenticated()) {
    //   authService
    //     .getCurrentUser()
    //     .then((latestUser) => {
    //       if (latestUser) {
    //         authSession.setUser(latestUser);
    //         setCurrentUser(latestUser);
    //       }
    //     })
    //     .catch(() => {
    //       // Ignore if fetching me fails
    //     });
    // }

    const handleAuth = () => {
      setCurrentUser(authSession.user());
      void loadEligibility();
    };

    window.addEventListener("auth-changed", handleAuth);

    return () => {
      window.removeEventListener("auth-changed", handleAuth);
    };
  }, [loadReviews, loadEligibility]);

  useEffect(() => {
    if (currentUser?.fullName) {
      setNewAuthor(currentUser.fullName);
    }
  }, [currentUser, showModal]);

  const handleOpenReviewModal = () => {
    setReplyingToReview(null);
    setNewAuthor(
      currentUser?.fullName ||
        (isManagerOrAdmin ? "Ban Quản Lý" : "Khách hàng"),
    );
    setNewRating(5);
    setNewContent("");
    setErrorMessage("");
    setShowModal(true);
  };

  const handleOpenReplyModal = (review: Review) => {
    setReplyingToReview(review);
    setNewAuthor(currentUser?.fullName || "Ban Quản Lý");
    setNewRating(5);
    setNewContent(`@${review.userName || "Khách hàng"}: `);
    setErrorMessage("");
    setShowModal(true);
  };

  const handleAddReview = async (e: FormEvent) => {
    e.preventDefault();

    if (!tour?.id) return;
    if (!newContent.trim()) {
      setErrorMessage("Vui lòng nhập nội dung đánh giá.");
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage("");

      await reviewService.create({
        tourId: tour.id,
        parentId: replyingToReview
          ? replyingToReview.id
          : undefined,
        bookingId: isManagerOrAdmin
          ? undefined
          : (eligibility?.eligibleBookingId ?? undefined),
        authorName:
          newAuthor.trim() ||
          currentUser?.fullName ||
          (isManagerOrAdmin ? "Ban Quản Lý" : "Khách hàng"),
        rating: newRating,
        content: newContent.trim(),
      });

      setShowModal(false);
      setNewContent("");
      setReplyingToReview(null);

      setSubmittedMessage(
        isManagerReviewAction
          ? replyingToReview
            ? `Đã đăng phản hồi cho bình luận của ${
                replyingToReview.userName || "khách hàng"
              } thành công!`
            : "Phản hồi của Ban Quản Lý đã được đăng thành công!"
          : "Cảm ơn bạn đã gửi đánh giá! Nhận xét của bạn đã được ghi nhận trên hệ thống.",
      );

      await Promise.all([loadReviews(), loadEligibility()]);

      setTimeout(() => setSubmittedMessage(""), 5000);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gửi đánh giá không thành công. Vui lòng thử lại!";

      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="tour-reviews-section mt-8 pt-8 border-t border-slate-200 scroll-mt-20"
    >
      <ReviewSectionHeader
        reviewsCount={reviews.length}
        tourId={tour.id}
        isMounted={isMounted}
        hasCurrentUser={Boolean(currentUser)}
        isManagerOrAdmin={isManagerOrAdmin}
        canReview={eligibility?.canReview}
        eligibilityLoading={eligibilityLoading}
        eligibility={eligibility}
        onOpenReviewModal={handleOpenReviewModal}
      />

      <ReviewEligibilityBanner
        tourId={tour.id}
        isMounted={isMounted}
        hasCurrentUser={Boolean(currentUser)}
        isManagerOrAdmin={isManagerOrAdmin}
        eligibilityLoading={eligibilityLoading}
        eligibility={eligibility}
      />

      <ReviewSuccessBanner message={submittedMessage} />

      <ReviewList
        reviews={reviews}
        loading={loading}
        isMounted={isMounted}
        isManagerOrAdmin={isManagerOrAdmin}
        onReply={handleOpenReplyModal}
      />

      {showModal && (
        <ReviewFormModal
          tourId={tour.id}
          replyingToReview={replyingToReview}
          isManagerOrAdmin={isManagerOrAdmin}
          eligibleBookingId={
            eligibility?.eligibleBookingId ?? undefined
          }
          submitting={submitting}
          errorMessage={errorMessage}
          newAuthor={newAuthor}
          newRating={newRating}
          newContent={newContent}
          onClose={() => setShowModal(false)}
          onSubmit={handleAddReview}
          onAuthorChange={setNewAuthor}
          onRatingChange={setNewRating}
          onContentChange={setNewContent}
        />
      )}
    </section>
  );
}