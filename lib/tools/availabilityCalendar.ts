import { addDays } from "@/convex/lib/dates/isoDates";
import type { IsoDate } from "@/convex/lib/dates/types";
import type { CalendarDay, CalendarRequest } from "./types";

/** One entry per day from today: whether an approved loan covers it, and whether the borrower picked it. */
export function buildCalendarDays({ today, dayCount, bookedRanges, selection }: CalendarRequest): CalendarDay[] {
  return Array.from({ length: dayCount }, (_, offset) => {
    const date = addDays(today, offset);
    return {
      date,
      isToday: offset === 0,
      isBooked: bookedRanges.some((range) => isWithin(date, range.startDate, range.endDate)),
      isSelected: selection !== null && isWithin(date, selection.startDate, selection.endDate),
    };
  });
}

/** True when the picked dates touch a day that is already booked, so the form can warn before the server refuses. */
export function selectionIsBooked(days: CalendarDay[]): boolean {
  return days.some((day) => day.isBooked && day.isSelected);
}

function isWithin(date: IsoDate, startDate: IsoDate, endDate: IsoDate): boolean {
  return startDate <= date && date <= endDate;
}
