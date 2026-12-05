import { describe, expect, it } from "vitest";
import { calculateEndDate, combineDateTimeToIso } from "@/app/manager/departures/types/departureManager";

describe("combineDateTimeToIso", () => {
  it("reads the date and time as Vietnam time (+07:00), whatever the browser timezone", () => {
    expect(combineDateTimeToIso("2027-04-06", "07:00")).toBe("2027-04-06T00:00:00.000Z");
    expect(combineDateTimeToIso("2027-04-07", "18:00")).toBe("2027-04-07T11:00:00.000Z");
  });

  it("defaults to 08:00", () => {
    expect(combineDateTimeToIso("2027-04-06")).toBe("2027-04-06T01:00:00.000Z");
  });

  it("gives a Vietnam date range of exactly durationDays dates with the computed end date", () => {
    const end = calculateEndDate("2027-04-06", 3);
    const days =
      (new Date(`${end}T00:00:00+07:00`).getTime() - new Date("2027-04-06T00:00:00+07:00").getTime()) / 86400000;

    expect(days).toBe(2);
  });
});
