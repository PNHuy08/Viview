"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ManagerIndexPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/manager/tours");
  }, [router]);

  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: "60vh", color: "#64748b" }}>
      Đang chuyển hướng tới trang Quản lý Tour...
    </div>
  );
}
