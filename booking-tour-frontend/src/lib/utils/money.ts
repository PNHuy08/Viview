
export function formatMoney(amount?: number) {
  if (amount == null) return "0 đ";
  return `${amount.toLocaleString("vi-VN")} đ`;
}

export function formatDateVietnamese(dateStr?: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })

// Giá trị bên trái sửa cho khớp với dữ liệu thật trong cột payment_method
const METHOD_LABEL: Record<string, string> = {
  "STRIPE": "Thẻ quốc tế",
  CARD: "Thẻ quốc tế",
}
export const methodLabel = (m: string) => METHOD_LABEL[m] ?? m