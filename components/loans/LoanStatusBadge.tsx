import { Badge } from "@/components/ui/Badge";
import type { LoanView } from "@/convex/model/loans/types";
import { LOAN_STATUS_LABELS, LOAN_STATUS_TONES } from "@/lib/loans/loanPresentation";

export function LoanStatusBadge({ loan }: { loan: Pick<LoanView, "status" | "isOverdue"> }) {
  if (loan.isOverdue) return <Badge tone="critical">Overdue</Badge>;
  return <Badge tone={LOAN_STATUS_TONES[loan.status]}>{LOAN_STATUS_LABELS[loan.status]}</Badge>;
}
