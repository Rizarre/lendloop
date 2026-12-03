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

export function MyRequests() {
  const loans = useQuery(api.loans.listMyRequests);
  const today = localToday(useNow());
  if (loans === undefined) return <LoadingState label="Loading your requests…" />;
  const sections = groupLoans(loans);
  const renderLoan = (loan: LoanView) => (
    <LoanCard loan={loan} counterpartLine={`From ${loan.lenderName}`} actions={borrowerActions(loan, today)} />
  );
  return (
    <>
      <PageHeader title="My requests" description="Things you've asked to borrow, and what happened next." />
      <LoanSection
        title="Waiting for an answer"
        loans={sections.open}
        emptyText="No pending requests."
        renderLoan={renderLoan}
      />
      <LoanSection
        title="Approved and borrowing"
        loans={sections.active}
        emptyText="Nothing approved or borrowed right now."
        renderLoan={renderLoan}
      />
      <LoanSection title="History" loans={sections.history} emptyText="No past loans yet." renderLoan={renderLoan} />
    </>
  );
}

/** Mirrors the server rule: a borrower can cancel until the loan starts. */
function borrowerActions(loan: LoanView, today: string) {
  const canCancel = loan.status === "requested" || (loan.status === "approved" && today < loan.startDate);
  if (!canCancel) return null;
  return <LoanActionButton loanId={loan._id} mutation={api.loans.cancel} label="Cancel" variant="danger" />;
}
