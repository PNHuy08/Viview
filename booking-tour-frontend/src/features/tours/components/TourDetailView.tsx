"use client";

import { useState } from "react";
import { NO_PLACE_LABEL } from "@/features/tours/utils/tourPlace";
import { seasonEmoji } from "@/features/tours/utils/season";
import Link from "next/link";
import { Star, MapPin, Clock, Users, Flame, ChevronRight, Compass } from "lucide-react";
import TourGallery from "./TourGallery";
import TourDeparturesSection from "./TourDeparturesSection";
import TourRelatedSection from "./TourRelatedSection";
import TourInfoAccordion from "./TourInfoAccordion";
import TourReviewsSection from "./TourReviewsSection";
import BookingPanel from "./BookingPanel";
import type { Tour, Departure, TourCard } from "../types/tour";

interface TourDetailViewProps {
  tour: Tour;
  departures: Departure[];
  relatedTours?: TourCard[];
}

function formatDurationText(days?: number): string {
  if (!days || days <= 1) return "1 Ngày";
  return `${days} Ngày ${days - 1} Đêm`;
}

export default function TourDetailView({ tour, departures, relatedTours = [] }: TourDetailViewProps) {
  // State for the currently selected departure
  const availableDepartures = departures.filter(
    (d) => String(d.status ?? "OPEN").toUpperCase() === "OPEN" && d.capacity > 0
  );
  const [selectedDeparture, setSelectedDeparture] = useState<Departure | undefined>(
    availableDepartures[0] || departures[0]
  );

  const durationDays = tour.durationDays || 2;
  const ratingScore = tour.rating || 4.8;
  const reviewsCount = tour.reviewsCount || 95;
  const destination = tour.destination || NO_PLACE_LABEL;
  const maxGuests = selectedDeparture?.capacity || 15;

  return (
    <main className="tour-detail-page">
      <div className="container py-4">
        {/* Breadcrumbs */}
        <nav className="tour-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="breadcrumb-link">Trang chủ</Link>
          <ChevronRight size={14} className="breadcrumb-separator" />
          <Link href="/tours" className="breadcrumb-link">Tour du lịch</Link>
          <ChevronRight size={14} className="breadcrumb-separator" />
          <span className="breadcrumb-current">{tour.title}</span>
        </nav>

        {/* Top Badges */}
        <div className="tour-top-badges">
          <span className="top-badge badge-bestseller">
            <Flame size={14} /> BEST SELLER
          </span>
          <span className="top-badge badge-category">
            <Compass size={14} /> {tour.category?.name?.toUpperCase() || "DU THUYỀN 5 SAO"}
          </span>
          {tour.season && (
            <span
              className="top-badge"
              style={{
                backgroundColor: "#fff7ed",
                color: "#c2410c",
                border: "1px solid #fed7aa",
                fontWeight: "700",
              }}
            >
              {seasonEmoji(tour.season)} {tour.season.name}
            </span>
          )}
        </div>

        {/* Tour Title */}
        <h1 className="tour-main-title">{tour.title}</h1>

        {tour.status === "INACTIVE" && (
          <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
            Tour đã tạm dừng — chỉ còn các chuyến khởi hành hiện có.
          </p>
        )}

        {/* Meta Bar */}
        <div className="tour-meta-bar">
          <div className="meta-item">
            <Star size={16} className="text-amber-500 fill-amber-500" />
            <strong className="text-slate-900">{ratingScore}</strong>
            <span className="text-slate-500">({reviewsCount} đánh giá)</span>
          </div>

          <div className="meta-item">
            <MapPin size={16} className="text-teal-600" />
            <span>{destination}</span>
          </div>

          <div className="meta-item">
            <Clock size={16} className="text-slate-600" />
            <span>{formatDurationText(durationDays)}</span>
          </div>

          <div className="meta-item">
            <Users size={16} className="text-slate-600" />
            <span>Tối đa {maxGuests} khách</span>
          </div>
        </div>

        {/* 5-Image Gallery */}
        <TourGallery images={tour.images || []} title={tour.title} />

        {/* Two-Column Main Content Layout */}
        <div className="tour-detail-two-col-layout mt-8">
          {/* Left Column (65%) */}
          <div className="tour-detail-left-col space-y-6">
            {/* 1. Lịch khởi hành */}
            <TourDeparturesSection
              departures={departures}
              selectedDeparture={selectedDeparture}
              onSelectDeparture={setSelectedDeparture}
              price={tour.price}
              durationDays={durationDays}
            />

            {/* 2. Tour liên quan */}
            <TourRelatedSection relatedTours={relatedTours} />

            {/* 3. Thông tin hành trình */}
            <TourInfoAccordion tour={tour} />

            {/* 4. Đánh giá từ khách hàng */}
            <TourReviewsSection tour={tour} />
          </div>

          {/* Right Column / Sticky Sidebar (35%) */}
          <div className="tour-detail-right-col">
            <BookingPanel
              tour={tour}
              departures={departures}
              selectedDeparture={selectedDeparture}
              onSelectDeparture={setSelectedDeparture}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
