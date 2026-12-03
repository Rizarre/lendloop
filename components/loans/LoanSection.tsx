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
    <section className="mt-10 first-of-type:mt-2">
      <h2 className="mb-3 flex items-baseline gap-2 text-lg font-semibold">
        {title}
        <span className="text-sm font-medium text-ink-subtle tabular-nums">{loans.length}</span>
      </h2>
      {loans.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line-strong px-4 py-5 text-sm text-ink-muted">
          {emptyText}
        </p>
      ) : (
        <ul className="grid gap-3 xl:grid-cols-2">
          {loans.map((loan) => (
            <li key={loan._id}>{renderLoan(loan)}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
