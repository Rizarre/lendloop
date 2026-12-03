import type { BadgeTone } from "@/components/ui/Badge";
import type { DeclineReason, LoanStatus, LoanView } from "@/convex/model/loans/types";
import type { LoanSections } from "./types";

export const LOAN_STATUS_LABELS: Record<LoanStatus, string> = {
  requested: "Requested",
  approved: "Approved",
  declined: "Declined",
  returned: "Returned",
  cancelled: "Cancelled",
};

export const LOAN_STATUS_TONES: Record<LoanStatus, BadgeTone> = {
  requested: "info",
  approved: "positive",
  declined: "neutral",
  returned: "neutral",
  cancelled: "neutral",
};

export const DECLINE_REASON_TEXT: Record<DeclineReason, string> = {
  declined_by_lender: "The lender declined this request.",
  dates_unavailable: "Declined automatically: another request for these dates was approved.",
  listing_removed: "Declined automatically: the listing was removed.",
};

/** Splits a loan list into what needs an answer, what is out now, and what is finished. */
export function groupLoans(loans: LoanView[]): LoanSections {
  return {
    open: loans.filter((loan) => loan.status === "requested"),
    active: loans.filter((loan) => loan.status === "approved"),
    history: loans.filter((loan) => loan.status !== "requested" && loan.status !== "approved"),
  };
}
