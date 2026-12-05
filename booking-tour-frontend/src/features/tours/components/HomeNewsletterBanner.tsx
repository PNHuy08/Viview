"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { authSession } from "@/lib/auth/session";
import type { UserInfo } from "@/types/auth";

export default function HomeNewsletterBanner() {
  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    const sync = () => setUser(authSession.user());
    sync();

    window.addEventListener("auth-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("auth-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <section className="mx-auto my-16 max-w-[1200px] px-6">
      <div className="rounded-3xl bg-gradient-to-br from-teal-800 to-teal-900 p-8 text-center text-white md:p-12 shadow-xl">
        <div className="mx-auto max-w-[580px]">
          {user ? (
            /* Khi ĐÃ ĐĂNG NHẬP */
            <div>
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-teal-700/80 px-4 py-1 text-xs font-bold text-teal-200">
                <Sparkles size={13} className="text-amber-300" />
                <span>ƯU ĐÃI THÀNH VIÊN ĐẶC BIỆT</span>
              </div>

              <h2 className="mb-3 text-2xl font-extrabold text-white md:text-3xl text-balance">
                Chào Mừng Trở Lại, {user.fullName || "Quý Khách"}!
              </h2>

              <p className="mb-6 text-sm text-teal-100/90 leading-relaxed text-balance">
                Hơn 500+ hành trình hấp dẫn với giá ưu đãi độc quyền đang chờ đón bạn khám phá hôm nay.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/tours"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-amber-600 hover:shadow-amber-500/20"
                >
                  <Compass size={18} />
                  <span>Khám Phá Tour Ngay</span>
                  <ArrowRight size={16} />
                </Link>

                <Link
                  href="/bookings"
                  className="inline-flex items-center gap-2 rounded-xl border border-teal-600/60 bg-teal-800/60 px-5 py-3 text-sm font-semibold text-teal-100 transition hover:bg-teal-700 hover:text-white"
                >
                  Tour đã đặt
                </Link>
              </div>
            </div>
          ) : (
            /* Khi CHƯA ĐĂNG NHẬP */
            <div>
              <h2 className="mb-3 text-2xl font-extrabold text-white md:text-3xl text-balance">
                Sẵn Sàng Cho Chuyến Đi Tiếp Theo?
              </h2>

              <p className="mb-6 text-sm text-teal-100/90 leading-relaxed text-balance">
                Đăng ký nhận bản tin để không bỏ lỡ các mã giảm giá lên đến 30% và lịch trình độc quyền mỗi tuần.
              </p>

              <form
                action="/register"
                method="GET"
                className="flex flex-wrap items-center justify-center gap-2.5"
              >
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="Nhập địa chỉ email của bạn..."
                  className="w-full flex-1 min-w-[260px] rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-800 placeholder-slate-400 outline-none"
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-amber-600 cursor-pointer shadow-md"
                >
                  Đăng Ký Ngay
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
