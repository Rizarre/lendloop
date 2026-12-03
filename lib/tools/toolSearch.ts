import { TOOL_CATEGORIES, TOOL_CATEGORY_LABELS } from "@/convex/model/tools/catalog";
import type { CategoryCounts, SearchableTool } from "./types";

const COMBINING_MARKS = /[̀-ͯ]/g;

/**
 * True when every word of the query appears somewhere in the tool's name,
 * description, category or lender. "rosa ladder" finds Rosa's ladder; an
 * empty query matches everything.
 */
export function matchesSearch(tool: SearchableTool, query: string): boolean {
  const haystack = normalize(
    [tool.name, tool.description, TOOL_CATEGORY_LABELS[tool.category], tool.owner.name].join(" "),
  );
  return searchTerms(query).every((term) => haystack.includes(term));
}

/** How many tools each category chip would show for the current search. */
export function countByCategory(tools: SearchableTool[], query: string): CategoryCounts {
  const counts = Object.fromEntries(TOOL_CATEGORIES.map((category) => [category, 0])) as CategoryCounts;
  for (const tool of tools) {
    if (matchesSearch(tool, query)) counts[tool.category] += 1;
  }
  return counts;
}

function searchTerms(query: string): string[] {
  return normalize(query).split(/\s+/).filter(Boolean);
}

/** Lower case and without accents, so "pate" finds "Pâté maker". */
function normalize(text: string): string {
  return text.normalize("NFD").replace(COMBINING_MARKS, "").toLowerCase();
}
