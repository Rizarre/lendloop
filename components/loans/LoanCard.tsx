import type { ReactNode } from "react";
import { ToolPhoto } from "@/components/tools/ToolPhoto";
import type { LoanView } from "@/convex/model/loans/types";
import { formatDateRange } from "@/lib/format/dates";
import { DECLINE_REASON_TEXT } from "@/lib/loans/loanPresentation";
import { AutomationActivity } from "./AutomationActivity";
import { LoanStatusBadge } from "./LoanStatusBadge";

interface LoanCardProps {
  loan: LoanView;
  /** Who the viewer is dealing with, e.g. "From Rosa" or "Borrower: Ben". */
  counterpartLine: string;
  actions?: ReactNode;
}

export function LoanCard({ loan, counterpartLine, actions }: LoanCardProps) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex gap-4">
        <ToolPhoto
          photoUrl={loan.toolPhotoUrl}
          alt=""
          className="aspect-4/3 w-24 shrink-0 self-start rounded-xl sm:w-28"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
            <h3 className="truncate font-semibold">{loan.toolName}</h3>
            <LoanStatusBadge loan={loan} />
          </div>
          <p className="text-sm font-medium text-ink">{formatDateRange(loan.startDate, loan.endDate)}</p>
          <p className="text-sm text-ink-muted">{counterpartLine}</p>
          {loan.declineReason && <p className="text-sm text-ink-muted">{DECLINE_REASON_TEXT[loan.declineReason]}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      <AutomationActivity activity={loan.activity} />
    </article>
  );
}
