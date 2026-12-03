import type { ToolAvailability } from "@/convex/model/tools/types";
import { formatDate } from "@/lib/format/dates";

const DOT_CLASSES = {
  available: "bg-forest-500",
  onLoan: "bg-amber-500",
  overdue: "bg-red-500",
} as const;

/** A white pill with a colored dot, readable on a photo and on a card alike. */
export function AvailabilityBadge({ availability }: { availability: ToolAvailability }) {
  const { dot, label } = describe(availability);
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-ink shadow-card">
      <span aria-hidden className={`size-2 rounded-full ${DOT_CLASSES[dot]}`} />
      {label}
    </span>
  );
}

function describe(availability: ToolAvailability): { dot: keyof typeof DOT_CLASSES; label: string } {
  if (availability.state === "available") return { dot: "available", label: "Available" };
  if (availability.overdue) return { dot: "overdue", label: `Overdue since ${formatDate(availability.until)}` };
  return { dot: "onLoan", label: `On loan until ${formatDate(availability.until)}` };
}
