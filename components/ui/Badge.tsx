import type { ReactNode } from "react";

/** Named for what the badge says, not for a color, so a palette change touches one file. */
export type BadgeTone = "neutral" | "positive" | "caution" | "critical" | "info" | "brand";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-sunken text-ink-muted",
  positive: "bg-forest-100 text-forest-800",
  caution: "bg-amber-100 text-amber-900",
  critical: "bg-red-100 text-red-800",
  info: "bg-sky-100 text-sky-900",
  brand: "bg-forest-700 text-white",
};

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
