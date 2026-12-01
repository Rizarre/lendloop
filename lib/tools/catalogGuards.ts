import { TOOL_CATEGORIES, TOOL_CONDITIONS } from "@/convex/model/tools/catalog";
import type { ToolCategory, ToolCondition } from "@/convex/model/tools/types";

// A <select> hands back a plain string; these narrow it without a blind cast.

export function isToolCategory(value: string): value is ToolCategory {
  return (TOOL_CATEGORIES as readonly string[]).includes(value);
}

export function isToolCondition(value: string): value is ToolCondition {
  return (TOOL_CONDITIONS as readonly string[]).includes(value);
}
