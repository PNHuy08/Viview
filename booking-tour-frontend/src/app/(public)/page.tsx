import React from "react";
import Link from "next/link";
import {
  Compass,
  MapPin,
  ShieldCheck,
  CircleDollarSign,
  UserCheck,
  Headphones,
  ArrowRight,
  Clock,
  Star,
  Flame,
  Heart,
  AlertTriangle,
} from "lucide-react";
import { getTours } from "@/features/tours/services/tourService";
import type { TourCard } from "@/features/tours/types/tour";
import HomeSearchForm from "@/features/tours/components/HomeSearchForm";
import HomeNewsletterBanner from "@/features/tours/components/HomeNewsletterBanner";

export default async function HomePage() {
  let tours: TourCard[] = [];
  try {
    tours = await getTours();
  } catch {
    tours = [];
  }

  const featuredTours = tours.length > 0 ? tours.slice(0, 4) : [];

  const destinations = [
    {
      name: "Vịnh Hạ Long",
      toursCount: "35+ tour",
      image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=600&q=80",
    },
    {
      name: "Đà Nẵng - Hội An",
      toursCount: "48+ tour",
      image: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=600&q=80",
    },
    {
      name: "Đảo Ngọc Phú Quốc",
      toursCount: "29+ tour",
      image: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=600&q=80",
    },
    {
      name: "Sa Pa - Fansipan",
      toursCount: "22+ tour",
      image: "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?auto=format&fit=crop&w=600&q=80",
    },
  ];

  return (
    <div style={{ backgroundColor: "#ffffff", minHeight: "100vh" }}>
      {/* 1. HERO SECTION WITH TROPICAL BACKGROUND IMAGE */}
      <section
        style={{
          position: "relative",
          backgroundImage:
            "linear-gradient(rgba(15, 23, 42, 0.45), rgba(15, 23, 42, 0.65)), url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=80')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          padding: "90px 20px 110px",
          color: "#ffffff",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: "980px", margin: "0 auto", position: "relative", zIndex: 10 }}>
          {/* Badge */}
          <div
            style={{
              display: "inline-block",
              padding: "6px 18px",
              backgroundColor: "#fef08a",
              color: "#854d0e",
              borderRadius: "30px",
              fontSize: "12px",
              fontWeight: "800",
              letterSpacing: "0.5px",
              textTransform: "uppercase",
              marginBottom: "20px",
            }}
          >
            TRẢI NGHIỆM DU LỊCH ĐẲNG CẤP
          </div>

          {/* Heading */}
          <h1
            style={{
              fontSize: "clamp(32px, 5.5vw, 54px)",
              fontWeight: "800",
              color: "#ffffff",
              lineHeight: "1.2",
              margin: "0 auto 18px",
              maxWidth: "800px",
              textShadow: "0 2px 10px rgba(0,0,0,0.3)",
            }}
          >
            Khám Phá Việt Nam & Thế Giới Trọn Vẹn
          </h1>

          {/* Subtitle */}
          <p
            style={{
              fontSize: "16px",
              color: "rgba(255, 255, 255, 0.9)",
              lineHeight: "1.6",
              maxWidth: "680px",
              margin: "0 auto 40px",
              textShadow: "0 1px 4px rgba(0,0,0,0.3)",
            }}
          >
            Hơn 500+ tour chất lượng cao với lịch trình hấp dẫn, hướng dẫn viên chuyên nghiệp và ưu đãi độc quyền.
          </p>

          {/* Floating Search Card (Client Component) */}
          <HomeSearchForm />
        </div>
      </section>

      {/* 2. VALUE PROPOSITIONS (4 Cards) */}
      <section style={{ maxWidth: "1200px", margin: "60px auto", padding: "0 24px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "24px" }}>
          <div style={{ backgroundColor: "#ffffff", padding: "28px 24px", borderRadius: "16px", border: "1px solid #f1f5f9", boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "50%", backgroundColor: "#e6fffa", color: "#0f766e", display: "grid", placeItems: "center", marginBottom: "16px" }}>
              <ShieldCheck size={26} />
            </div>
            <h3 style={{ fontSize: "17px", fontWeight: "700", color: "#1e293b", margin: "0 0 8px 0" }}>Bảo Hiểm Toàn Diện</h3>
            <p style={{ fontSize: "13.5px", color: "#64748b", margin: 0, lineHeight: "1.5" }}>Mọi chuyến đi đều được bảo hiểm du lịch quốc tế bảo vệ trọn vẹn.</p>
          </div>

          <div style={{ backgroundColor: "#ffffff", padding: "28px 24px", borderRadius: "16px", border: "1px solid #f1f5f9", boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "50%", backgroundColor: "#fefce8", color: "#d97706", display: "grid", placeItems: "center", marginBottom: "16px" }}>
              <CircleDollarSign size={26} />
            </div>
            <h3 style={{ fontSize: "17px", fontWeight: "700", color: "#1e293b", margin: "0 0 8px 0" }}>Giá Tốt Nhất</h3>
            <p style={{ fontSize: "13.5px", color: "#64748b", margin: 0, lineHeight: "1.5" }}>Cam kết giá minh bạch, không phí ẩn và hoàn hủy linh hoạt.</p>
          </div>

          <div style={{ backgroundColor: "#ffffff", padding: "28px 24px", borderRadius: "16px", border: "1px solid #f1f5f9", boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "50%", backgroundColor: "#f0fdf4", color: "#16a34a", display: "grid", placeItems: "center", marginBottom: "16px" }}>
              <UserCheck size={26} />
            </div>
            <h3 style={{ fontSize: "17px", fontWeight: "700", color: "#1e293b", margin: "0 0 8px 0" }}>Hướng Dẫn Chuyên Nghiệp</h3>
            <p style={{ fontSize: "13.5px", color: "#64748b", margin: 0, lineHeight: "1.5" }}>Đội ngũ hướng dẫn viên giàu kinh nghiệm, nhiệt tình và am hiểu văn hóa.</p>
          </div>

          <div style={{ backgroundColor: "#ffffff", padding: "28px 24px", borderRadius: "16px", border: "1px solid #f1f5f9", boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}>
            <div style={{ width: "48px", height: "48px", borderRadius: "50%", backgroundColor: "#eff6ff", color: "#2563eb", display: "grid", placeItems: "center", marginBottom: "16px" }}>
              <Headphones size={26} />
            </div>
            <h3 style={{ fontSize: "17px", fontWeight: "700", color: "#1e293b", margin: "0 0 8px 0" }}>Hỗ Trợ 24/7</h3>
            <p style={{ fontSize: "13.5px", color: "#64748b", margin: 0, lineHeight: "1.5" }}>Tổng đài viên luôn đồng hành và hỗ trợ quý khách mọi lúc mọi nơi.</p>
          </div>
        </div>
      </section>

      {/* 3. FEATURED TOURS */}
      <section style={{ maxWidth: "1200px", margin: "60px auto", padding: "0 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "28px" }}>
          <div>
            <h2 style={{ fontSize: "26px", fontWeight: "800", color: "#0f172a", margin: "0 0 6px 0" }}>Tour Nổi Bật</h2>
            <p style={{ fontSize: "14px", color: "#64748b", margin: 0 }}>Những hành trình được yêu thích nhất trong mùa này</p>
          </div>
          <Link
            href="/tours"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 16px",
              backgroundColor: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              color: "#0f766e",
              fontWeight: "600",
              fontSize: "13px",
              textDecoration: "none",
            }}
          >
            Xem tất cả <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "24px" }}>
          {featuredTours.map((tour) => {
            const hasNoDepartures =
              tour.upcomingDeparturesCount === 0 ||
              tour.departureDateText === "Chưa có chuyến đi" ||
              tour.departureDateText === "Chưa có lịch khởi hành";

            return (
              <div
                key={tour.id}
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "16px",
                  overflow: "hidden",
                  border: hasNoDepartures ? "1px dashed #cbd5e1" : "1px solid #e2e8f0",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
                  display: "flex",
                  flexDirection: "column",
                  opacity: hasNoDepartures ? 0.76 : 1,
                  filter: hasNoDepartures ? "grayscale(15%)" : "none",
                  transition: "opacity 0.2s",
                }}
              >
                <div style={{ position: "relative", height: "190px", overflow: "hidden" }}>
                  <img
                    src={tour.imageUrl || "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80"}
                    alt={tour.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      top: "12px",
                      left: "12px",
                      padding: "4px 10px",
                      borderRadius: "20px",
                      fontSize: "11px",
                      fontWeight: "700",
                      backgroundColor: "#fef3c7",
                      color: "#b45309",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <Flame size={12} /> {tour.category?.name || "Best Seller"}
                  </span>
                  {hasNoDepartures && (
                    <span
                      style={{
                        position: "absolute",
                        top: "12px",
                        right: "12px",
                        padding: "4px 9px",
                        borderRadius: "12px",
                        fontSize: "10.5px",
                        fontWeight: "700",
                        backgroundColor: "#fef3c7",
                        color: "#b45309",
                        border: "1px solid #fde68a",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <AlertTriangle size={11} /> Chưa có chuyến đi
                    </span>
                  )}
                  <button
                    style={{
                      position: "absolute",
                      top: hasNoDepartures ? "42px" : "12px",
                      right: "12px",
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      backgroundColor: "rgba(255,255,255,0.9)",
                      border: "none",
                      cursor: "pointer",
                      display: "grid",
                      placeItems: "center",
                      color: "#64748b",
                    }}
                  >
                    <Heart size={16} />
                  </button>
                </div>

                <div style={{ padding: "18px", flex: 1, display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "#64748b", marginBottom: "6px" }}>
                    <MapPin size={13} color="#0f766e" /> {tour.category?.name || "Việt Nam"}
                  </div>
                  <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#1e293b", margin: "0 0 10px 0", lineHeight: "1.4" }}>
                    <Link href={`/tours/${tour.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                      {tour.title}
                    </Link>
                  </h3>

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "12px", color: "#64748b", marginBottom: "14px" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <Clock size={13} /> {tour.durationDays || 3}N2Đ
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "3px", color: "#d97706", fontWeight: "700" }}>
                      <Star size={13} fill="#d97706" /> 4.9
                    </span>
                  </div>

                  <div style={{ marginTop: "auto", borderTop: "1px solid #f1f5f9", paddingTop: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      {hasNoDepartures ? (
                        <span style={{ fontSize: "11px", color: "#d97706", fontWeight: "700", display: "block" }}>Chưa có lịch đi</span>
                      ) : (
                        <span style={{ fontSize: "11px", color: "#94a3b8", display: "block" }}>Giá từ</span>
                      )}
                      <span style={{ fontSize: "16px", fontWeight: "800", color: "#0f766e" }}>
                        {typeof tour.price === "number" ? tour.price.toLocaleString("vi-VN") + "đ" : tour.price}
                      </span>
                    </div>
                    <Link
                      href={`/tours/${tour.id}`}
                      style={{
                        padding: "8px 14px",
                        backgroundColor: "#0f766e",
                        color: "#fff",
                        borderRadius: "6px",
                        fontSize: "12px",
                        fontWeight: "600",
                        textDecoration: "none",
                      }}
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. TOP DESTINATIONS */}
      <section style={{ maxWidth: "1200px", margin: "60px auto", padding: "0 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "28px" }}>
          <div>
            <h2 style={{ fontSize: "26px", fontWeight: "800", color: "#0f172a", margin: "0 0 6px 0" }}>Điểm Đến Nổi Bật</h2>
            <p style={{ fontSize: "14px", color: "#64748b", margin: 0 }}>Những tọa độ check-in không thể bỏ lỡ</p>
          </div>
          <Link
            href="/departures"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 16px",
              backgroundColor: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              color: "#0f766e",
              fontWeight: "600",
              fontSize: "13px",
              textDecoration: "none",
            }}
          >
            Khám phá tất cả <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }}>
          {destinations.map((dest, index) => (
            <Link
              key={index}
              href={`/tours?keyword=${encodeURIComponent(dest.name)}`}
              style={{
                position: "relative",
                height: "220px",
                borderRadius: "16px",
                overflow: "hidden",
                display: "block",
                textDecoration: "none",
              }}
            >
              <img src={dest.image} alt={dest.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.1) 60%)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  padding: "16px",
                  color: "#ffffff",
                }}
              >
                <h3 style={{ fontSize: "18px", fontWeight: "700", margin: "0 0 4px 0" }}>{dest.name}</h3>
                <span style={{ fontSize: "12px", opacity: 0.9, display: "flex", alignItems: "center", gap: "4px" }}>
                  <Compass size={13} /> {dest.toursCount} có sẵn
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. CTA NEWSLETTER BANNER */}
      <HomeNewsletterBanner />
    </div>
  );
}
