import type { ReactNode } from "react";

interface AdminSectionProps {
  title: string;
  /** How many rows the section holds, once they have loaded. */
  count?: number;
  children: ReactNode;
}

export function AdminSection({ title, count, children }: AdminSectionProps) {
  return (
    <section className="mt-10 first-of-type:mt-2">
      <h2 className="mb-3 flex items-baseline gap-2 text-lg font-semibold">
        {title}
        {count !== undefined && <span className="text-sm font-medium text-ink-subtle tabular-nums">{count}</span>}
      </h2>
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">{children}</div>
    </section>
  );
}

export const ROW_CLASSES =
  "flex flex-col gap-3 border-b border-line px-4 py-3.5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:px-5";

export const EMPTY_ROW_CLASSES = "px-5 py-4 text-sm text-ink-muted";
