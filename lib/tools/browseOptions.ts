import type { ToolFilters, ToolSortOrder } from "./types";

export const TOOL_SORT_ORDERS = ["available_first", "newest", "name"] as const;

export const TOOL_SORT_LABELS: Record<ToolSortOrder, string> = {
  available_first: "Available first",
  newest: "Newest",
  name: "Name, A to Z",
};

export const DEFAULT_TOOL_FILTERS: ToolFilters = { query: "", category: null, sortOrder: "available_first" };

/** How far ahead the tool dialog draws bookings. */
export const AVAILABILITY_CALENDAR_DAYS = 28;
