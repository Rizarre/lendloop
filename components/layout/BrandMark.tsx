import { ArrowsClockwiseIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";

const TONE_CLASSES = {
  onDark: { mark: "bg-white text-forest-800", name: "text-white outline-white" },
  onLight: { mark: "bg-forest-700 text-white", name: "text-ink" },
} as const;

export function BrandMark({ tone, href = "/" }: { tone: keyof typeof TONE_CLASSES; href?: string }) {
  const classes = TONE_CLASSES[tone];
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2.5 rounded-full text-lg font-semibold tracking-tight ${classes.name}`}
    >
      <span aria-hidden className={`grid size-8 place-items-center rounded-full ${classes.mark}`}>
        <ArrowsClockwiseIcon weight="bold" className="size-4.5" />
      </span>
      LendLoop
    </Link>
  );
}
