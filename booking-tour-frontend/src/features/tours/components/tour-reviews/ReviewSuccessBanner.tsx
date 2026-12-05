import { Check } from "lucide-react";

interface ReviewSuccessBannerProps {
  message: string;
}

export function ReviewSuccessBanner({ message }: ReviewSuccessBannerProps) {
  if (!message) {
    return null;
  }

  return (
    <div className="review-success-banner mt-4 p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl flex items-center gap-2 text-sm font-semibold">
      <Check size={16} />
      <span>{message}</span>
    </div>
  );
}
