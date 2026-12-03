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

/** The browser re-encodes every photo to JPEG before upload, so that is the only type stored. */
export const TOOL_PHOTO_CONTENT_TYPE = "image/jpeg";
export const TOOL_PHOTO_MAX_BYTES = 2 * 1024 * 1024;
/** An upload no listing claimed within a day was abandoned or refused. */
export const UNCLAIMED_PHOTO_MAX_AGE_MS = 24 * 60 * 60 * 1000;
export const UNCLAIMED_PHOTO_SWEEP_LIMIT = 200;

/** The public page is a teaser, not an export of the catalogue. */
export const PUBLIC_TOOL_LIMIT = 50;

export const BROWSE_TOOL_LIMIT = 200;
