import Link from "next/link";

export default function TourNotFound() {
  return (
    <main className="container section">
      <div className="empty">
        Không tìm thấy tour này. <Link href="/tours" style={{ color: "#0f766e", fontWeight: 800 }}>Quay lại danh sách tour</Link>.
      </div>
    </main>
  );
}
