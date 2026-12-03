import { describe, expect, it } from "vitest";
import { buildCalendarDays, selectionIsBooked } from "../lib/tools/availabilityCalendar";
import type { CalendarRequest } from "../lib/tools/types";

const BASE: CalendarRequest = { today: "2026-12-30", dayCount: 5, bookedRanges: [], selection: null };

const datesWhere = (request: CalendarRequest, flag: "isBooked" | "isSelected" | "isToday") =>
  buildCalendarDays(request)
    .filter((day) => day[flag])
    .map((day) => day.date);

describe("the availability strip", () => {
  it("starts today and runs for the days asked, across a year end", () => {
    expect(buildCalendarDays(BASE).map((day) => day.date)).toEqual([
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
    expect(datesWhere(BASE, "isToday")).toEqual(["2026-12-30"]);
  });

  it("marks both ends of a booking as taken", () => {
    const request = { ...BASE, bookedRanges: [{ startDate: "2026-12-31", endDate: "2027-01-01" }] };
    expect(datesWhere(request, "isBooked")).toEqual(["2026-12-31", "2027-01-01"]);
  });

  it("marks a booking that began before today", () => {
    const request = { ...BASE, bookedRanges: [{ startDate: "2026-12-20", endDate: "2026-12-30" }] };
    expect(datesWhere(request, "isBooked")).toEqual(["2026-12-30"]);
  });

  it("marks the dates the borrower picked, including a single day", () => {
    const request = { ...BASE, selection: { startDate: "2027-01-02", endDate: "2027-01-02" } };
    expect(datesWhere(request, "isSelected")).toEqual(["2027-01-02"]);
  });

  it("marks nothing as picked before the borrower has chosen", () => {
    expect(datesWhere(BASE, "isSelected")).toEqual([]);
  });
});

describe("warning about a clash", () => {
  const booked = [{ startDate: "2026-12-31", endDate: "2027-01-01" }];

  it("warns when the picked dates touch a booked day", () => {
    const request = { ...BASE, bookedRanges: booked, selection: { startDate: "2027-01-01", endDate: "2027-01-03" } };
    expect(selectionIsBooked(buildCalendarDays(request))).toBe(true);
  });

  it("stays quiet when the picked dates are free", () => {
    const request = { ...BASE, bookedRanges: booked, selection: { startDate: "2027-01-02", endDate: "2027-01-03" } };
    expect(selectionIsBooked(buildCalendarDays(request))).toBe(false);
  });
});
