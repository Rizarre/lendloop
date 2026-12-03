const DATE_FORMAT = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const RELATIVE_FORMAT = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const WEEKDAY_FORMAT = new Intl.DateTimeFormat("en", { weekday: "narrow", timeZone: "UTC" });
const DAY_OF_MONTH_FORMAT = new Intl.DateTimeFormat("en", { day: "numeric", timeZone: "UTC" });

const SECOND_MS = 1000;
const RELATIVE_UNITS: Array<{ unit: Intl.RelativeTimeFormatUnit; ms: number }> = [
  { unit: "day", ms: 24 * 60 * 60 * SECOND_MS },
  { unit: "hour", ms: 60 * 60 * SECOND_MS },
  { unit: "minute", ms: 60 * SECOND_MS },
];

/** Loan dates are calendar days stored in UTC, so they are formatted in UTC to avoid shifting a day. */
export function formatDate(isoDate: string): string {
  return DATE_FORMAT.format(toUtcDate(isoDate));
}

/** "M", "T", "W"… for the availability strip. */
export function formatWeekdayInitial(isoDate: string): string {
  return WEEKDAY_FORMAT.format(toUtcDate(isoDate));
}

export function formatDayOfMonth(isoDate: string): string {
  return DAY_OF_MONTH_FORMAT.format(toUtcDate(isoDate));
}

export function formatDateRange(startDate: string, endDate: string): string {
  return startDate === endDate ? formatDate(startDate) : `${formatDate(startDate)} – ${formatDate(endDate)}`;
}

export function formatRelativeTime(epochMs: number, nowMs: number): string {
  const elapsedMs = epochMs - nowMs;
  const match = RELATIVE_UNITS.find(({ ms }) => Math.abs(elapsedMs) >= ms);
  if (!match) return "just now";
  return RELATIVE_FORMAT.format(Math.round(elapsedMs / match.ms), match.unit);
}

function toUtcDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00.000Z`);
}

/** Today's date where the neighbor is, as `YYYY-MM-DD`, for the date picker's minimum. */
export function localToday(nowMs: number): string {
  const now = new Date(nowMs);
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
