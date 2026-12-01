import { addDays, daysBetween, isIsoDate } from "../../lib/dates/isoDates";
import type { DateRange, IsoDate } from "../../lib/dates/types";
import { InvalidInputError } from "../../lib/errors/errors";
import { MAX_BOOKING_LEAD_DAYS, MAX_LOAN_DAYS, START_DATE_GRACE_DAYS } from "./constants";

/** Server-side date rules for a new request; the date picker's limits are only a convenience. */
export function assertValidRequestDates(range: DateRange, today: IsoDate): void {
  assertWellFormed(range);
  assertNotInPast(range, today);
  assertWithinBookingWindow(range, today);
  assertWithinMaxLength(range);
}

function assertWellFormed({ startDate, endDate }: DateRange): void {
  if (!isIsoDate(startDate) || !isIsoDate(endDate)) {
    throw new InvalidInputError("Dates must be real calendar dates in YYYY-MM-DD form.");
  }
  if (endDate < startDate) throw new InvalidInputError("The end date must be on or after the start date.");
}

function assertNotInPast({ startDate }: DateRange, today: IsoDate): void {
  if (startDate < addDays(today, -START_DATE_GRACE_DAYS)) {
    throw new InvalidInputError("The start date can't be in the past.");
  }
}

function assertWithinBookingWindow({ startDate }: DateRange, today: IsoDate): void {
  if (startDate > addDays(today, MAX_BOOKING_LEAD_DAYS)) {
    throw new InvalidInputError(`Requests can start at most ${MAX_BOOKING_LEAD_DAYS} days ahead.`);
  }
}

function assertWithinMaxLength({ startDate, endDate }: DateRange): void {
  const loanDays = daysBetween(startDate, endDate) + 1;
  if (loanDays > MAX_LOAN_DAYS) throw new InvalidInputError(`A loan can last at most ${MAX_LOAN_DAYS} days.`);
}
