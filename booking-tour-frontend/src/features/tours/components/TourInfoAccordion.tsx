"use client";

import { useState } from "react";
import {
  Info,
  ChevronDown,
  Star,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  Check,
  X as XIcon,
} from "lucide-react";
import type { Tour } from "../types/tour";

interface TourInfoAccordionProps {
  tour: Tour;
}

export default function TourInfoAccordion({ tour }: TourInfoAccordionProps) {
  // Store open state for each accordion section (defaults to highlights open)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    highlights: true,
    itinerary: false,
    inclusions: false,
    policies: false,
  });

  const allOpen = Object.values(openSections).every(Boolean);

  const toggleAll = () => {
    const nextState = !allOpen;
    setOpenSections({
      highlights: nextState,
      itinerary: nextState,
      inclusions: nextState,
      policies: nextState,
    });
  };

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const durationText = tour.durationDays && tour.durationDays > 1
    ? `${tour.durationDays} Ngày ${tour.durationDays - 1} Đêm`
    : "1 Ngày";

  return (
    <section className="tour-detail-card tour-info-accordion-section" aria-label="Thông tin hành trình">
      {/* Header */}
      <div className="tour-info-header">
        <div>
          <div className="flex items-center gap-2">
            <Info size={20} className="text-teal-600" />
            <h2 className="tour-section-heading">Thông tin hành trình</h2>
          </div>
          <p className="tour-section-subheading">
            Mở từng mục để xem chi tiết, tránh nội dung quá dài trên một màn hình.
          </p>
        </div>
        <button
          type="button"
          className="btn-toggle-all"
          onClick={toggleAll}
        >
          {allOpen ? "Thu gọn tất cả" : "Mở tất cả"}
        </button>
      </div>

      <div className="accordion-wrapper">
        {/* Section 1: Điểm nổi bật */}
        <div className={`accordion-item ${openSections.highlights ? "is-open" : ""}`}>
          <button
            type="button"
            className="accordion-title-btn"
            onClick={() => toggleSection("highlights")}
            aria-expanded={openSections.highlights}
          >
            <span className="flex items-center gap-2">
              <Star size={18} className="text-amber-500 fill-amber-500" />
              <strong>Điểm nổi bật</strong>
            </span>
            <ChevronDown size={18} className="accordion-chevron" />
          </button>

          {openSections.highlights && (
            <div className="accordion-content">
              <p className="highlights-desc">
                {tour.description || "Hành trình chạm đỉnh Nóc nhà Đông Dương, check-in bản Cát Cát thơ mộng, thưởng thức đặc sản lẩu cá hồi và văn hóa Tây Bắc độc đáo."}
              </p>

              <div className="highlights-feature-grid">
                <div className="feature-item">
                  <Check size={16} className="feature-icon" />
                  <span>{tour.description?.slice(0, 95) || "Hành trình chạm đỉnh Nóc nhà Đông Dương, check-in các thắng cảnh thơ mộng."}</span>
                </div>
                <div className="feature-item">
                  <Check size={16} className="feature-icon" />
                  <span>Hành trình {durationText} tại {tour.destination || "điểm đến nổi tiếng"}</span>
                </div>
                <div className="feature-item">
                  <Check size={16} className="feature-icon" />
                  <span>Lịch khởi hành linh hoạt với nhiều lựa chọn phù hợp mọi lịch trình</span>
                </div>
                <div className="feature-item">
                  <Check size={16} className="feature-icon" />
                  <span>Hướng dẫn viên chuyên nghiệp đồng hành và chăm sóc chu đáo theo từng chuyến</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Lịch trình */}
        <div className={`accordion-item ${openSections.itinerary ? "is-open" : ""}`}>
          <button
            type="button"
            className="accordion-title-btn"
            onClick={() => toggleSection("itinerary")}
            aria-expanded={openSections.itinerary}
          >
            <span className="flex items-center gap-2">
              <MapPin size={18} className="text-teal-600" />
              <strong>Lịch trình</strong>
            </span>
            <ChevronDown size={18} className="accordion-chevron" />
          </button>

          {openSections.itinerary && (
            <div className="accordion-content">
              {tour.itinerary && tour.itinerary.length > 0 ? (
                <div className="itinerary-timeline">
                  {tour.itinerary.map((item, index) => (
                    <div key={item.id || index} className="timeline-node">
                      <div className="timeline-badge">
                        {item.displayOrder ?? index + 1}
                      </div>
                      <div className="timeline-body">
                        <h4 className="timeline-title">
                          {item.name || `Điểm tham quan ${index + 1}`}
                        </h4>
                        <p className="timeline-desc">
                          {item.description || "Khám phá phong cảnh tuyệt đẹp, trải nghiệm văn hóa địa phương và chụp những bức ảnh kỷ niệm khó quên."}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-notice">
                  Lịch trình chi tiết đang được cập nhật. Vui lòng liên hệ hỗ trợ để nhận lịch trình mới nhất.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Section 3: Bao gồm & không bao gồm */}
        <div className={`accordion-item ${openSections.inclusions ? "is-open" : ""}`}>
          <button
            type="button"
            className="accordion-title-btn"
            onClick={() => toggleSection("inclusions")}
            aria-expanded={openSections.inclusions}
          >
            <span className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-600" />
              <strong>Bao gồm & không bao gồm</strong>
            </span>
            <ChevronDown size={18} className="accordion-chevron" />
          </button>

          {openSections.inclusions && (
            <div className="accordion-content">
              <div className="inclusions-grid">
                {/* Column: Bao gồm */}
                <div className="inc-col inc-included">
                  <h4 className="inc-header text-emerald-700">✓ Dịch vụ bao gồm</h4>
                  <ul className="inc-list">
                    <li><Check size={15} className="text-emerald-600" /> Xe du lịch đưa đón đời mới chất lượng cao, máy lạnh suốt tuyến</li>
                    <li><Check size={15} className="text-emerald-600" /> Khách sạn/Resort tiêu chuẩn tiện nghi đầy đủ (2 khách/phòng)</li>
                    <li><Check size={15} className="text-emerald-600" /> Các bữa ăn chính theo chương trình ẩm thực địa phương đặc sắc</li>
                    <li><Check size={15} className="text-emerald-600" /> Vé tham quan tất cả các điểm trong chương trình</li>
                    <li><Check size={15} className="text-emerald-600" /> Hướng dẫn viên vui vẻ, nhiệt tình, giàu kinh nghiệm</li>
                    <li><Check size={15} className="text-emerald-600" /> Bảo hiểm du lịch trọn gói mức bồi thường tối đa 50.000.000đ/vụ</li>
                    <li><Check size={15} className="text-emerald-600" /> Nước suối 1 chai/ngày & khăn lạnh phục vụ suốt hành trình</li>
                  </ul>
                </div>

                {/* Column: Không bao gồm */}
                <div className="inc-col inc-excluded">
                  <h4 className="inc-header text-rose-700">✗ Dịch vụ không bao gồm</h4>
                  <ul className="inc-list">
                    <li><XIcon size={15} className="text-rose-500" /> Thuế VAT (8-10%) nếu quý khách yêu cầu xuất hóa đơn đỏ</li>
                    <li><XIcon size={15} className="text-rose-500" /> Chi phí cá nhân: giặt ủi, điện thoại, minibar khách sạn</li>
                    <li><XIcon size={15} className="text-rose-500" /> Đồ uống (bia, rượu, nước ngọt) ngoài tiêu chuẩn bữa ăn</li>
                    <li><XIcon size={15} className="text-rose-500" /> Tiền bồi dưỡng (Tip) tự nguyện cho Hướng dẫn viên & Lái xe</li>
                    <li><XIcon size={15} className="text-rose-500" /> Chi phí phát sinh ngoài chương trình do yếu tố thời tiết, thiên tai</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Section 4: Lưu ý & chính sách */}
        <div className={`accordion-item ${openSections.policies ? "is-open" : ""}`}>
          <button
            type="button"
            className="accordion-title-btn"
            onClick={() => toggleSection("policies")}
            aria-expanded={openSections.policies}
          >
            <span className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-600" />
              <strong>Lưu ý & chính sách</strong>
            </span>
            <ChevronDown size={18} className="accordion-chevron" />
          </button>

          {openSections.policies && (
            <div className="accordion-content">
              <div className="policy-block">
                <h4>Chính sách hoàn hủy tour:</h4>
                <ul className="policy-list">
                  <li><strong>Hủy trước 7 ngày khởi hành:</strong> Miễn phí hủy tour 100% không mất phí.</li>
                  <li><strong>Hủy từ 3 - 6 ngày trước khởi hành:</strong> Phí hủy 50% tổng giá trị tour.</li>
                  <li><strong>Hủy trong vòng 2 ngày hoặc vắng mặt:</strong> Phí hủy 100% tổng giá trị tour.</li>
                </ul>
              </div>

              <div className="policy-block mt-3">
                <h4>Giấy tờ tùy thân & quy định:</h4>
                <ul className="policy-list">
                  <li>Quý khách vui lòng mang theo CCCD/Hộ chiếu bản gốc còn hạn khi đi tour. Trẻ em mang theo giấy khai sinh bản sao/gốc.</li>
                  <li>Trẻ em dưới 2 tuổi được miễn phí vé tour (bố mẹ tự túc chăm sóc). Trẻ em 5 - 11 tuổi tính 70% giá tour người lớn.</li>
                  <li>Quý khách có bệnh lý đặc biệt hoặc ăn chay vui lòng thông báo trước ít nhất 24h trước giờ khởi hành.</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
