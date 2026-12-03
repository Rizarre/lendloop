import type { Icon } from "@phosphor-icons/react";
import { SquaresFourIcon } from "@phosphor-icons/react/ssr";
import { TOOL_CATEGORIES, TOOL_CATEGORY_LABELS } from "@/convex/model/tools/catalog";
import type { ToolCategory } from "@/convex/model/tools/types";
import type { CategoryCounts } from "@/lib/tools/types";
import { CATEGORY_ICONS } from "./categoryIcons";

interface CategoryChipsProps {
  selected: ToolCategory | null;
  /** How many tools each category holds for the current search. */
  counts: CategoryCounts;
  onSelect: (category: ToolCategory | null) => void;
}

export function CategoryChips({ selected, counts, onSelect }: CategoryChipsProps) {
  const total = TOOL_CATEGORIES.reduce((sum, category) => sum + counts[category], 0);
  return (
    <div
      role="group"
      aria-label="Filter by category"
      className="scroll-row -mx-4 flex gap-2 px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      <Chip
        icon={SquaresFourIcon}
        label="All"
        count={total}
        isSelected={selected === null}
        onSelect={() => onSelect(null)}
      />
      {TOOL_CATEGORIES.map((category) => (
        <Chip
          key={category}
          icon={CATEGORY_ICONS[category]}
          label={TOOL_CATEGORY_LABELS[category]}
          count={counts[category]}
          isSelected={selected === category}
          onSelect={() => onSelect(category)}
        />
      ))}
    </div>
  );
}

interface ChipProps {
  icon: Icon;
  label: string;
  count: number;
  isSelected: boolean;
  onSelect: () => void;
}

function Chip({ icon: ChipIcon, label, count, isSelected, onSelect }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-line-strong bg-surface py-2 pl-3 pr-3.5 text-sm font-medium text-ink-muted transition-colors hover:border-ink-subtle hover:text-ink aria-pressed:border-forest-700 aria-pressed:bg-forest-700 aria-pressed:font-semibold aria-pressed:text-white"
    >
      <ChipIcon aria-hidden weight={isSelected ? "fill" : "regular"} className="size-4.5" />
      {label}
      <span className="text-xs text-ink-subtle tabular-nums group-aria-pressed:text-forest-200">{count}</span>
    </button>
  );
}
