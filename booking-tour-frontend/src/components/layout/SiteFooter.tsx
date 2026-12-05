import Link from "next/link";
import { Compass, MapPin, Phone, Mail } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer style={{ backgroundColor: "#0f172a", color: "#94a3b8", padding: "60px 0 30px", fontSize: "14px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 24px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "40px",
            marginBottom: "48px",
          }}
        >
          {/* Cột 1: Brand & Giới thiệu */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#ffffff", fontSize: "20px", fontWeight: "800", marginBottom: "14px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: "#f59e0b", color: "#fff", display: "grid", placeItems: "center" }}>
                <Compass size={18} />
              </div>
              <span style={{ color: "#ffffff" }}>BookingTour</span>
            </div>
            <p style={{ lineHeight: "1.6", fontSize: "13.5px", color: "#94a3b8", marginBottom: "18px" }}>
              Nền tảng đặt tour du lịch hàng đầu, mang đến trải nghiệm khám phá văn hóa và cảnh sắc thiên nhiên tuyệt vời với mức giá tối ưu và dịch vụ chuẩn mực.
            </p>
          </div>

          {/* Cột 2: Điểm Đến */}
          <div>
            <h4 style={{ color: "#ffffff", fontSize: "15px", fontWeight: "700", marginBottom: "16px" }}>Điểm Đến</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "13px" }}>
              <Link href="/tours" style={{ color: "inherit", textDecoration: "none" }}>Du Lịch Miền Bắc</Link>
              <Link href="/tours" style={{ color: "inherit", textDecoration: "none" }}>Du Lịch Miền Trung</Link>
              <Link href="/tours" style={{ color: "inherit", textDecoration: "none" }}>Du Lịch Miền Nam</Link>
              <Link href="/tours" style={{ color: "inherit", textDecoration: "none" }}>Du Thuyền Vịnh Hạ Long</Link>
              <Link href="/tours" style={{ color: "inherit", textDecoration: "none" }}>Tour Biển Đảo Phú Quốc</Link>
            </div>
          </div>

          {/* Cột 3: Liên Kết Nhanh */}
          <div>
            <h4 style={{ color: "#ffffff", fontSize: "15px", fontWeight: "700", marginBottom: "16px" }}>Liên Kết Nhanh</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "13px" }}>
              <Link href="/tours" style={{ color: "inherit", textDecoration: "none" }}>Danh sách tour</Link>
              <Link href="/bookings" style={{ color: "inherit", textDecoration: "none" }}>Lịch sử đặt tour</Link>
              <Link href="/reviews" style={{ color: "inherit", textDecoration: "none" }}>Đánh giá của khách hàng</Link>
              <Link href="/login" style={{ color: "inherit", textDecoration: "none" }}>Đăng nhập</Link>
              <Link href="/register" style={{ color: "inherit", textDecoration: "none" }}>Đăng ký thành viên</Link>
            </div>
          </div>

          {/* Cột 4: Thông Tin Liên Hệ */}
          <div>
            <h4 style={{ color: "#ffffff", fontSize: "15px", fontWeight: "700", marginBottom: "16px" }}>Liên Hệ</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                <MapPin size={16} color="#14b8a6" style={{ marginTop: "2px", flexShrink: 0 }} />
                <span>Tòa nhà Innovation, Quận 1, TP. Hồ Chí Minh</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Phone size={16} color="#14b8a6" style={{ flexShrink: 0 }} />
                <span>Hotline: 1900 6868 (8:00 - 21:00)</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Mail size={16} color="#14b8a6" style={{ flexShrink: 0 }} />
                <span>support@bookingtour.vn</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: "1px solid #1e293b",
            paddingTop: "24px",
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
            fontSize: "12px",
            color: "#64748b",
          }}
        >
          <span>© 2026 BookingTour. Tất cả quyền được bảo lưu.</span>
          <span>Chính sách bảo mật | Điều khoản dịch vụ</span>
        </div>
      </div>
    </footer>
  );
}
