import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import type { LoanView } from "@/convex/model/loans/types";
import { formatDateRange } from "@/lib/format/dates";
import { DECLINE_REASON_TEXT } from "@/lib/loans/loanPresentation";
import { AutomationActivity } from "./AutomationActivity";
import { LoanStatusBadge } from "./LoanStatusBadge";

interface LoanCardProps {
  loan: LoanView;
  /** Who the viewer is dealing with, e.g. "From Rosa" or "Ben wants it". */
  counterpartLine: string;
  actions?: ReactNode;
}

export function LoanCard({ loan, counterpartLine, actions }: LoanCardProps) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{loan.toolName}</h3>
          <p className="text-sm text-stone-600">
            {formatDateRange(loan.startDate, loan.endDate)} · {counterpartLine}
          </p>
        </div>
        <LoanStatusBadge loan={loan} />
      </div>
      {loan.declineReason && <p className="text-sm text-stone-600">{DECLINE_REASON_TEXT[loan.declineReason]}</p>}
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      <AutomationActivity activity={loan.activity} />
    </Card>
  );
}
