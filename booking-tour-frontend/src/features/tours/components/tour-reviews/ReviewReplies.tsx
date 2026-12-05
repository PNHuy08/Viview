import { Building2 } from "lucide-react";
import type { Review } from "@/features/reviews/types/review";
import { formatDate } from "./utils";

interface ReviewRepliesProps {
  replies: Review[];
}

export function ReviewReplies({ replies }: ReviewRepliesProps) {
  if (replies.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 ml-4 sm:ml-9 pl-3.5 border-l-2 border-teal-500 space-y-2.5">
      {replies.map((reply) => (
        <div key={reply.id} className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/80 space-y-1.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                <Building2 size={14} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-800 text-xs">
                    {reply.userName || "Ban Quản Lý"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-700 bg-teal-100/70 border border-teal-200 px-2 py-0.5 rounded-full">
                    <Building2 size={10} /> Phản hồi từ Ban Quản Lý
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">
                  {reply.createdAt ? formatDate(reply.createdAt) : "Gần đây"}
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed pl-9">{reply.content}</p>
        </div>
      ))}
    </div>
  );
}
