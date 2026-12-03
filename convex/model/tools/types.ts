import type { Id } from "../../_generated/dataModel";
import type { DateRange, IsoDate } from "../../lib/dates/types";
import type { TOOL_CATEGORIES, TOOL_CONDITIONS } from "./catalog";

export type ToolCategory = (typeof TOOL_CATEGORIES)[number];
export type ToolCondition = (typeof TOOL_CONDITIONS)[number];

/** The editable fields of a listing, as the owner submits them. */
export interface ToolDetails {
  name: string;
  category: ToolCategory;
  condition: ToolCondition;
  description: string;
}

/** Derived from approved loans at read time; never stored on the tool. */
export type ToolAvailability =
  { state: "available"; nextBookingStart: IsoDate | null } | { state: "on_loan"; until: IsoDate; overdue: boolean };

/** The only fields the public, signed-out page may see. No ids, no owner. */
export interface PublicToolView {
  name: string;
  category: ToolCategory;
}

export interface OwnerSummary {
  name: string;
  trustedLender: boolean;
}

export interface BrowseToolView extends ToolDetails {
  _id: Id<"tools">;
  photoUrl: string | null;
  listedAt: number;
  owner: OwnerSummary;
  isMine: boolean;
  availability: ToolAvailability;
  bookedRanges: DateRange[];
}

export interface MyToolView extends ToolDetails {
  _id: Id<"tools">;
  photoUrl: string | null;
  isListed: boolean;
  availability: ToolAvailability;
  openRequestCount: number;
}

export interface AdminToolView {
  _id: Id<"tools">;
  name: string;
  category: ToolCategory;
  photoUrl: string | null;
  isListed: boolean;
  owner: OwnerSummary;
}
