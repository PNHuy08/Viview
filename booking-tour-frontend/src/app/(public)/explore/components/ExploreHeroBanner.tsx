import React from "react";
import { Sparkles } from "lucide-react";

export default function ExploreHeroBanner() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-xl mb-12">
      {/* Background Image with Dark Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-65 scale-105 transition-transform duration-1000"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&auto=format&fit=crop&q=80')`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/50 to-slate-900/40" />

      {/* Content */}
      <div className="relative z-10 px-6 py-14 sm:px-12 sm:py-20 text-center max-w-3xl mx-auto flex flex-col items-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 text-xs font-bold tracking-wide uppercase mb-4 backdrop-blur-xs shadow-xs">
          <Sparkles size={13} className="text-amber-300" />
          <span>CẢM HỨNG BẤT TẬN</span>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight text-white mb-4 leading-tight">
          Khám Phá Các Tọa Độ Du Lịch Tuyệt Mỹ
        </h1>

        {/* Subtitle */}
        <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal max-w-2xl opacity-90">
          Từ kỳ quan thiên nhiên miền Bắc, di sản văn hóa miền Trung đến biển đảo ngọc miền Nam cùng các chủ đề du lịch phong phú.
        </p>
      </div>
    </div>
  );
}
