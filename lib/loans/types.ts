import type { LoanView } from "@/convex/model/loans/types";

export interface LoanSections {
  /** Waiting for the lender's answer. */
  open: LoanView[];
  /** Approved and not yet returned: upcoming, in progress or overdue. */
  active: LoanView[];
  /** Declined, cancelled or returned. */
  history: LoanView[];
}
