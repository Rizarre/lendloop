"use client";

import { useQuery } from "convex/react";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoadingState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import type { LoanView } from "@/convex/model/loans/types";
import { localToday } from "@/lib/format/dates";
import { useNow } from "@/lib/hooks/useNow";
import { groupLoans } from "@/lib/loans/loanPresentation";
import { LoanActionButton } from "./LoanActionButton";
import { LoanCard } from "./LoanCard";
import { LoanSection } from "./LoanSection";

export function IncomingRequests() {
  const loans = useQuery(api.loans.listIncoming);
  const today = localToday(useNow());
  if (loans === undefined) return <LoadingState label="Loading incoming requests…" />;
  const sections = groupLoans(loans);
  const renderLoan = (loan: LoanView) => (
    <LoanCard loan={loan} counterpartLine={`Borrower: ${loan.borrowerName}`} actions={lenderActions(loan, today)} />
  );
  return (
    <>
      <PageHeader
        title="Incoming requests"
        description="Requests to borrow your tools. Approving one declines any that clash with it."
      />
      <LoanSection
        title="Needs your answer"
        loans={sections.open}
        emptyText="No requests waiting."
        renderLoan={renderLoan}
      />
      <LoanSection
        title="Approved and out on loan"
        loans={sections.active}
        emptyText="Nothing approved or out right now."
        renderLoan={renderLoan}
      />
      <LoanSection title="History" loans={sections.history} emptyText="No past loans yet." renderLoan={renderLoan} />
    </>
  );
}

function lenderActions(loan: LoanView, today: string) {
  if (loan.status === "requested") {
    return (
      <>
        <LoanActionButton loanId={loan._id} mutation={api.loans.approve} label="Approve" variant="primary" />
        <LoanActionButton loanId={loan._id} mutation={api.loans.decline} label="Decline" />
      </>
    );
  }
  // Mirrors the server rule: a loan can be marked returned once it has started.
  if (loan.status === "approved" && loan.startDate <= today) {
    return <LoanActionButton loanId={loan._id} mutation={api.loans.markReturned} label="Mark returned" />;
  }
  return null;
}
