import type { Doc } from "../../_generated/dataModel";
import type { DateRange, IsoDate } from "../../lib/dates/types";
import type { ToolAvailability } from "./types";

// Availability is computed from approved loans every time it is read. Storing
// it on the tool as well would give two sources of truth that can disagree.

export function deriveAvailability(approvedLoans: Doc<"loans">[], today: IsoDate): ToolAvailability {
  const current = approvedLoans.find((loan) => loan.startDate <= today);
  if (current) {
    return { state: "on_loan", until: current.endDate, overdue: current.endDate < today };
  }
  return { state: "available", nextBookingStart: earliestStart(approvedLoans) };
}

/** Approved bookings a borrower must avoid, without saying who holds them. */
export function bookedRanges(approvedLoans: Doc<"loans">[]): DateRange[] {
  return approvedLoans
    .map(({ startDate, endDate }) => ({ startDate, endDate }))
    .sort((first, second) => first.startDate.localeCompare(second.startDate));
}

function earliestStart(loans: Doc<"loans">[]): IsoDate | null {
  const starts = loans.map((loan) => loan.startDate).sort();
  return starts[0] ?? null;
}
