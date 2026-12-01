import type { ToolCategory, ToolCondition } from "./types";

export const TOOL_CATEGORIES = [
  "power_tools",
  "hand_tools",
  "garden",
  "kitchen",
  "camping",
  "cleaning",
  "ladders_and_moving",
  "other",
] as const;

export const TOOL_CONDITIONS = ["like_new", "good", "fair", "well_used"] as const;

export const TOOL_CATEGORY_LABELS: Record<ToolCategory, string> = {
  power_tools: "Power tools",
  hand_tools: "Hand tools",
  garden: "Garden",
  kitchen: "Kitchen",
  camping: "Camping",
  cleaning: "Cleaning",
  ladders_and_moving: "Ladders & moving",
  other: "Other",
};

export const TOOL_CONDITION_LABELS: Record<ToolCondition, string> = {
  like_new: "Like new",
  good: "Good",
  fair: "Fair",
  well_used: "Well used",
};

export const TOOL_NAME_MIN_LENGTH = 2;
export const TOOL_NAME_MAX_LENGTH = 80;
export const TOOL_DESCRIPTION_MAX_LENGTH = 500;

/** The public page is a teaser, not an export of the catalogue. */
export const PUBLIC_TOOL_LIMIT = 50;

export const BROWSE_TOOL_LIMIT = 200;
