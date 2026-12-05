import { describe, expect, it } from "vitest";
import { ApiError } from "@/types/api";
import {
  TOUR_NOT_ACTIVE_MESSAGE,
  canCreateDepartureFor,
  TOUR_DURATION_LOCKED_MESSAGE,
  departureErrorMessage,
  departureLengthError,
  tourErrorMessage,
} from "../../utils/departureRules";
import { isYearRoundSeason, seasonBadgeText, seasonEmoji } from "../../utils/season";
import { getSeasonBadgeText } from "../../components/tour-listing/utils";
import { SEASONS_LIST } from "../../components/tour-listing/constants";

describe("departure rules", () => {
  it("uses the exact notification text", () => {
    expect(TOUR_NOT_ACTIVE_MESSAGE).toBe("Chỉ được đặt chuyến đi với tour Đang mở bán");
  });

  it("only allows creating departures for ACTIVE tours", () => {
    expect(canCreateDepartureFor({ status: "ACTIVE" })).toBe(true);
    expect(canCreateDepartureFor({ status: "INACTIVE" })).toBe(false);
    expect(canCreateDepartureFor({ status: "DRAFT" })).toBe(false);
    expect(canCreateDepartureFor(undefined)).toBe(false);
  });

  it("maps the TOUR_NOT_ACTIVE conflict to the Vietnamese notification", () => {
    const conflict = new ApiError("Departures can only be created for ACTIVE tours", 409, "TOUR_NOT_ACTIVE");

    expect(departureErrorMessage(conflict, "fallback")).toBe(TOUR_NOT_ACTIVE_MESSAGE);
  });

  it("maps DEPARTURE_DURATION_MISMATCH to the tour's number of days", () => {
    const mismatch = new ApiError("Departure must last 3 day(s)", 409, "DEPARTURE_DURATION_MISMATCH");

    expect(departureErrorMessage(mismatch, "fallback", 3)).toBe(
      "Chuyến đi phải kéo dài đúng 3 ngày theo số ngày của tour."
    );
    expect(departureErrorMessage(mismatch, "fallback")).toBe("Chuyến đi phải kéo dài đúng số ngày của tour.");
  });

  it("maps TOUR_DURATION_LOCKED to the Vietnamese message and keeps other tour errors", () => {
    const locked = new ApiError("Tour duration can't be changed", 409, "TOUR_DURATION_LOCKED");

    expect(tourErrorMessage(locked, "fallback")).toBe(TOUR_DURATION_LOCKED_MESSAGE);
    expect(tourErrorMessage(new Error("Boom"), "fallback")).toBe("Boom");
    expect(tourErrorMessage({}, "fallback")).toBe("fallback");
  });

  it("flags an end date that does not match the tour duration", () => {
    expect(departureLengthError("2027-04-06", "2027-04-08", 3)).toBeNull();
    expect(departureLengthError("2027-04-06", "2027-04-07", 3)).toBe(
      "Chuyến đi phải kéo dài đúng 3 ngày theo số ngày của tour."
    );
    expect(departureLengthError("2027-04-06", "2027-04-10", 3)).not.toBeNull();
    expect(departureLengthError("2027-04-06", "2027-04-05", 3)).not.toBeNull();
    expect(departureLengthError("2027-04-06", "2027-04-06", 1)).toBeNull();
  });

  it("does not flag incomplete input", () => {
    expect(departureLengthError("", "2027-04-08", 3)).toBeNull();
    expect(departureLengthError("2027-04-06", "", 3)).toBeNull();
    expect(departureLengthError("2027-04-06", "2027-04-08", undefined)).toBeNull();
  });

  it("keeps other error messages and falls back when there is none", () => {
    expect(departureErrorMessage(new Error("Boom"), "fallback")).toBe("Boom");
    expect(departureErrorMessage({}, "fallback")).toBe("fallback");
  });
});

describe("season helpers", () => {
  const yearRound = { name: "Quanh Năm / Không giới hạn mùa", startMonth: 1, startDay: 1, endMonth: 12, endDay: 31 };
  const winter = { name: "Mùa Đông - Nghỉ Dưỡng Sương Mờ", startMonth: 11, startDay: 1, endMonth: 12, endDay: 31 };

  it("recognises the year-round season by its range", () => {
    expect(isYearRoundSeason(yearRound)).toBe(true);
    expect(isYearRoundSeason(winter)).toBe(false);
    expect(isYearRoundSeason(undefined)).toBe(false);
  });

  it("picks an emoji and badge text per season", () => {
    expect(seasonEmoji(yearRound)).toBe("🌐");
    expect(seasonEmoji(winter)).toBe("❄️");
    expect(seasonBadgeText({ id: 5, ...yearRound })).toBe("Cả năm (Từ 01/01 đến 31/12)");
  });

  it("covers the year-round season in the public season filter", () => {
    expect(SEASONS_LIST.some((season) => season.id === 5 && season.label === "Quanh năm")).toBe(true);
    expect(getSeasonBadgeText("Quanh Năm / Không giới hạn mùa")).toBe("🌐 Quanh Năm");
  });
});
