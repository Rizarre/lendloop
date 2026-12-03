import { matchesSearch } from "./toolSearch";
import { sortTools } from "./toolSorting";
import type { SearchableTool, SortableTool, ToolFilters } from "./types";

/** The tools the browse grid shows for the current search, category and sort order. */
export function selectTools<Tool extends SearchableTool & SortableTool>(tools: Tool[], filters: ToolFilters): Tool[] {
  const matching = tools.filter(
    (tool) => (filters.category === null || tool.category === filters.category) && matchesSearch(tool, filters.query),
  );
  return sortTools(matching, filters.sortOrder);
}
