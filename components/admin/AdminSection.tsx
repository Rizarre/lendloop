import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

export function AdminSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <Card className="p-0 sm:p-0">{children}</Card>
    </section>
  );
}

export const ROW_CLASSES =
  "flex flex-col gap-2 border-b border-stone-100 px-4 py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between";
