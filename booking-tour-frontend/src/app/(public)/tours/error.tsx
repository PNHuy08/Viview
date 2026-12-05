"use client";

export default function ToursError({ reset }: { reset: () => void }) {
  return (
    <main className="container section">
      <div className="error-state panel">
        <h2>Không thể tải dữ liệu tour</h2>
        <p className="muted">Kiểm tra backend/API URL rồi thử lại. Mock API chỉ hoạt động khi được bật rõ ràng trong môi trường.</p>
        <button type="button" className="btn btn-primary" onClick={reset}>Thử lại</button>
      </div>
    </main>
  );
}
