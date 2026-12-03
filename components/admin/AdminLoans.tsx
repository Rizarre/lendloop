"use client";

import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { useQuery } from "convex/react";
import { AutomationActivity } from "@/components/loans/AutomationActivity";
import { LoanStatusBadge } from "@/components/loans/LoanStatusBadge";
import { ToolPhoto } from "@/components/tools/ToolPhoto";
import { LoadingState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import type { LoanView } from "@/convex/model/loans/types";
import { formatDateRange } from "@/lib/format/dates";
import { AdminSection, EMPTY_ROW_CLASSES } from "./AdminSection";

export function AdminLoans() {
  const loans = useQuery(api.admin.listAllLoans);
  return (
    <AdminSection title="All loans" count={loans?.length}>
      {loans === undefined && <LoadingState />}
      {loans?.length === 0 && <p className={EMPTY_ROW_CLASSES}>No loans yet.</p>}
      <ul>
        {loans?.map((loan) => (
          <LoanRow key={loan._id} loan={loan} />
        ))}
      </ul>
    </AdminSection>
  );
}

function LoanRow({ loan }: { loan: LoanView }) {
  return (
    <li className="flex flex-col gap-3 border-b border-line px-4 py-3.5 last:border-b-0 sm:px-5">
      <div className="flex items-center gap-4">
        <ToolPhoto photoUrl={loan.toolPhotoUrl} alt="" className="aspect-4/3 w-16 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{loan.toolName}</p>
          <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-ink-muted">
            {loan.lenderName}
            <ArrowRightIcon weight="bold" className="size-3.5" aria-label="lends to" />
            {loan.borrowerName} · {formatDateRange(loan.startDate, loan.endDate)}
          </p>
        </div>
        <LoanStatusBadge loan={loan} />
      </div>
      <AutomationActivity activity={loan.activity} />
    </li>
  );
}
