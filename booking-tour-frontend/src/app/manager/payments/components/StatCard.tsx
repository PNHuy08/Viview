import type { ReactNode } from "react";

const THEMES = {
  blue: "from-sky-500 to-sky-700",
  green: "from-emerald-500 to-emerald-700",
  orange: "from-amber-500 to-orange-700",
  red: "from-rose-500 to-rose-700",
  purple: "from-violet-500 to-violet-700",
} as const;

type StatCardTheme = keyof typeof THEMES;

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  footerIcon?: ReactNode;
  footer?: string;
  theme?: StatCardTheme;
  className?: string;
}

export default function StatCard({
  label,
  value,
  icon,
  footerIcon,
  footer,
  theme = "blue",
  className = "",
}: StatCardProps) {
  return (
    <div
      className={`relative rounded-xl bg-gradient-to-br ${THEMES[theme]} p-5 text-white shadow-md ${className}`}
    >
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium uppercase tracking-wide text-white/80">
          {label}
        </p>
        {icon && <span className="text-2xl text-white/70">{icon}</span>}
      </div>

      <p className="mt-2 text-3xl font-bold">{value}</p>

      {footer && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-white/80">
          {footerIcon}
          <span>{footer}</span>
        </p>
      )}
    </div>
  );
}