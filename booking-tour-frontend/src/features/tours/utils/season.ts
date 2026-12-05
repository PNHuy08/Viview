import type { Season } from "../types/tour";

/** "Quanh Năm / Không giới hạn mùa": the season that spans 01/01 to 31/12. */
export function isYearRoundSeason(season?: Pick<Season, "startMonth" | "startDay" | "endMonth" | "endDay">) {
  return (
    !!season &&
    season.startMonth === 1 &&
    season.startDay === 1 &&
    season.endMonth === 12 &&
    season.endDay === 31
  );
}

export function seasonEmoji(season: Pick<Season, "name" | "startMonth" | "startDay" | "endMonth" | "endDay">) {
  if (isYearRoundSeason(season)) return "🌐";
  if (season.name.includes("Xuân")) return "🌸";
  if (season.name.includes("Hè")) return "☀️";
  if (season.name.includes("Thu")) return "🍂";
  if (season.name.includes("Đông")) return "❄️";
  return "🗓️";
}

/** Text of the range badge next to the season label. */
export function seasonBadgeText(season: Season) {
  if (isYearRoundSeason(season)) return "Cả năm (Từ 01/01 đến 31/12)";
  return season.rangeText || `Tháng ${season.startMonth} - Tháng ${season.endMonth}`;
}
