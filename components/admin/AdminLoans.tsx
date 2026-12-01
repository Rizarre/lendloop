"use client";

import { useQuery } from "convex/react";
import { AutomationActivity } from "@/components/loans/AutomationActivity";
import { LoanStatusBadge } from "@/components/loans/LoanStatusBadge";
import { LoadingState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import { formatDateRange } from "@/lib/format/dates";
import { AdminSection } from "./AdminSection";

export function AdminLoans() {
  const loans = useQuery(api.admin.listAllLoans);
  return (
    <AdminSection title="All loans">
      {loans === undefined && <LoadingState />}
      {loans?.length === 0 && <p className="px-4 py-3 text-sm text-stone-500">No loans yet.</p>}
      <ul>
        {loans?.map((loan) => (
          <li key={loan._id} className="flex flex-col gap-2 border-b border-stone-100 px-4 py-3 last:border-b-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium">{loan.toolName}</p>
                <p className="text-sm text-stone-500">
                  {loan.lenderName} → {loan.borrowerName} · {formatDateRange(loan.startDate, loan.endDate)}
                </p>
              </div>
              <LoanStatusBadge loan={loan} />
            </div>
            <AutomationActivity activity={loan.activity} />
          </li>
        ))}
      </ul>
    </AdminSection>
  );
}
