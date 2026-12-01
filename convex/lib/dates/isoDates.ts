import type { DateRange, IsoDate } from "./types";

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATE_LENGTH = 10;

/** True only for real calendar dates in `YYYY-MM-DD` form (rejects 2026-02-30). */
export function isIsoDate(value: string): value is IsoDate {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && toIsoDate(parsed.getTime()) === value;
}

export function toIsoDate(epochMs: number): IsoDate {
  return new Date(epochMs).toISOString().slice(0, ISO_DATE_LENGTH);
}

export function todayUtc(nowMs: number): IsoDate {
  return toIsoDate(nowMs);
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return toIsoDate(Date.parse(`${date}T00:00:00.000Z`) + days * MS_PER_DAY);
}

/** Whole days from `from` to `to`; negative when `to` is earlier. */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((Date.parse(`${to}T00:00:00.000Z`) - Date.parse(`${from}T00:00:00.000Z`)) / MS_PER_DAY);
}

/** Both ranges are inclusive, so a loan ending on the 5th overlaps one starting on the 5th. */
export function rangesOverlap(first: DateRange, second: DateRange): boolean {
  return first.startDate <= second.endDate && second.startDate <= first.endDate;
}
