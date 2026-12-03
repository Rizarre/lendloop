import { CaretDownIcon } from "@phosphor-icons/react/ssr";
import { TOOL_SORT_LABELS, TOOL_SORT_ORDERS } from "@/lib/tools/browseOptions";
import type { ToolSortOrder } from "@/lib/tools/types";

interface SortMenuProps {
  sortOrder: ToolSortOrder;
  onChange: (sortOrder: ToolSortOrder) => void;
}

export function SortMenu({ sortOrder, onChange }: SortMenuProps) {
  // A <select> hands back a plain string; this narrows it without a blind cast.
  function select(value: string) {
    const chosen = TOOL_SORT_ORDERS.find((order) => order === value);
    if (chosen) onChange(chosen);
  }

  return (
    <label className="relative inline-flex items-center text-sm text-ink-muted">
      <span className="mr-2">Sort</span>
      <select
        value={sortOrder}
        onChange={(event) => select(event.target.value)}
        className="appearance-none rounded-full border border-line-strong bg-surface py-1.5 pl-3.5 pr-9 font-semibold text-ink transition-colors hover:border-ink-subtle focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100"
      >
        {TOOL_SORT_ORDERS.map((order) => (
          <option key={order} value={order}>
            {TOOL_SORT_LABELS[order]}
          </option>
        ))}
      </select>
      <CaretDownIcon aria-hidden weight="bold" className="pointer-events-none absolute right-3.5 size-3.5 text-ink" />
    </label>
  );
}
