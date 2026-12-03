import type { SortableTool, ToolSortOrder } from "./types";

type ToolComparator = (first: SortableTool, second: SortableTool) => number;

const byName: ToolComparator = (first, second) => first.name.localeCompare(second.name);

const byNewest: ToolComparator = (first, second) => second.listedAt - first.listedAt || byName(first, second);

/** Free tools first; then the ones on loan, soonest back first. */
const byAvailability: ToolComparator = (first, second) =>
  returnRank(first).localeCompare(returnRank(second)) || byName(first, second);

const COMPARATORS: Record<ToolSortOrder, ToolComparator> = {
  available_first: byAvailability,
  newest: byNewest,
  name: byName,
};

/** Returns a new, sorted list; the live query result is never reordered in place. */
export function sortTools<Tool extends SortableTool>(tools: Tool[], sortOrder: ToolSortOrder): Tool[] {
  return [...tools].sort(COMPARATORS[sortOrder]);
}

/** ISO dates sort as text, and the empty string sorts before every date. */
function returnRank({ availability }: SortableTool): string {
  return availability.state === "available" ? "" : availability.until;
}
