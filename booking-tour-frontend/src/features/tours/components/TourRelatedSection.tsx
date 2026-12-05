import Link from "next/link";
import { NO_PLACE_LABEL } from "@/features/tours/utils/tourPlace";
import { Compass, Clock, MapPin, Star } from "lucide-react";
import type { TourCard } from "../types/tour";

interface TourRelatedSectionProps {
  relatedTours: TourCard[];
}

function formatDurationText(days?: number): string {
  if (!days || days <= 1) return "1 Ngày";
  return `${days} Ngày ${days - 1} Đêm`;
}

export default function TourRelatedSection({ relatedTours }: TourRelatedSectionProps) {
  if (!relatedTours || relatedTours.length === 0) return null;

  return (
    <section className="tour-detail-card tour-related-section" aria-label="Tour liên quan">
      <div className="tour-related-header">
        <div className="flex items-center gap-2">
          <Compass size={20} className="text-teal-600" />
          <h2 className="tour-section-heading">Tour liên quan</h2>
        </div>
        <p className="tour-section-subheading">
          Gợi ý hành trình tương tự để bạn dễ so sánh và lựa chọn.
        </p>
      </div>

      <div className="related-tours-grid">
        {relatedTours.slice(0, 3).map((tour, idx) => {
          const badgeText = idx === 0 ? "Tour nổi bật" : idx === 1 ? "Tour mới nhất" : "Được yêu thích";
          const badgeClass = idx === 2 ? "badge-orange" : "badge-red";
          const ratingScore = tour.rating || 9.8;
          const reviewsCount = tour.reviewsCount || 12;

          return (
            <Link
              key={`${tour.id}-${idx}`}
              href={`/tours/${tour.id}`}
              className="related-tour-card"
            >
              {/* Image & Badge */}
              <div className="related-img-box">
                <img
                  src={tour.imageUrl || "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80"}
                  alt={tour.title}
                  className="related-img"
                  loading="lazy"
                />
                <span className={`related-card-badge ${badgeClass}`}>
                  {badgeText}
                </span>
              </div>

              {/* Card Body */}
              <div className="related-card-body">
                {/* Rating line */}
                <div className="related-rating-tag">
                  <span className="rating-pill">
                    <Star size={12} className="fill-emerald-600 text-emerald-600" />
                    <strong>{ratingScore >= 5 ? ratingScore.toFixed(1) : (ratingScore * 2).toFixed(1)}</strong> Tuyệt vời ({reviewsCount})
                  </span>
                </div>

                {/* Title */}
                <h3 className="related-card-title" title={tour.title}>
                  {tour.title}
                </h3>

                {/* Duration & Location */}
                <div className="related-card-meta">
                  <span className="flex items-center gap-1">
                    <Clock size={13} className="text-slate-400" />
                    {formatDurationText(tour.durationDays)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin size={13} className="text-slate-400" />
                    {tour.destination || NO_PLACE_LABEL}
                  </span>
                </div>

                {/* Price */}
                <div className="related-card-price">
                  <span className="text-xs text-slate-500">Giá từ</span>{" "}
                  <strong className="price-val">{tour.price.toLocaleString("vi-VN")} đ</strong>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
