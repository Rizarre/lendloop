import { TOOL_CATEGORIES, TOOL_CATEGORY_LABELS } from "@/convex/model/tools/catalog";
import type { ToolCategory } from "@/convex/model/tools/types";

interface CategoryFilterProps {
  selected: ToolCategory | undefined;
  onSelect: (category: ToolCategory | undefined) => void;
}

const PILL_CLASSES =
  "rounded-full border px-3 py-1 text-sm transition-colors border-stone-300 bg-white text-stone-700 hover:bg-stone-100 aria-pressed:border-brand-700 aria-pressed:bg-brand-700 aria-pressed:text-white";

export function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div role="group" aria-label="Filter by category" className="mb-5 flex flex-wrap gap-2">
      <button
        type="button"
        aria-pressed={selected === undefined}
        onClick={() => onSelect(undefined)}
        className={PILL_CLASSES}
      >
        All
      </button>
      {TOOL_CATEGORIES.map((category) => (
        <button
          key={category}
          type="button"
          aria-pressed={selected === category}
          onClick={() => onSelect(category)}
          className={PILL_CLASSES}
        >
          {TOOL_CATEGORY_LABELS[category]}
        </button>
      ))}
    </div>
  );
}
