import type { ReactNode } from "react";
import type { LoanView } from "@/convex/model/loans/types";

interface LoanSectionProps {
  title: string;
  loans: LoanView[];
  emptyText: string;
  renderLoan: (loan: LoanView) => ReactNode;
}

export function LoanSection({ title, loans, emptyText, renderLoan }: LoanSectionProps) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-500">
        {title} <span className="text-stone-400">({loans.length})</span>
      </h2>
      {loans.length === 0 ? (
        <p className="text-sm text-stone-500">{emptyText}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {loans.map((loan) => (
            <li key={loan._id}>{renderLoan(loan)}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
