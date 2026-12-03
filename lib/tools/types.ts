import type { Id } from "@/convex/_generated/dataModel";
import type { IsoDate } from "@/convex/lib/dates/types";
import type { BrowseToolView, ToolCategory, ToolDetails } from "@/convex/model/tools/types";
import type { TOOL_SORT_ORDERS } from "./browseOptions";

export type ToolSortOrder = (typeof TOOL_SORT_ORDERS)[number];

/** What the browse page narrows the live tool list by. `category: null` means every category. */
export interface ToolFilters {
  query: string;
  category: ToolCategory | null;
  sortOrder: ToolSortOrder;
}

/** The fields search reads. Narrower than the view, so the search can be tested without a backend. */
export type SearchableTool = Pick<BrowseToolView, "name" | "description" | "category"> & {
  owner: Pick<BrowseToolView["owner"], "name">;
};

export type SortableTool = Pick<BrowseToolView, "name" | "listedAt" | "availability">;

export type CategoryCounts = Record<ToolCategory, number>;

/** One cell of the availability strip in the tool dialog. */
export interface CalendarDay {
  date: IsoDate;
  isToday: boolean;
  isBooked: boolean;
  isSelected: boolean;
}

export interface CalendarRequest {
  today: IsoDate;
  dayCount: number;
  bookedRanges: BrowseToolView["bookedRanges"];
  /** The dates in the request form, or null before the borrower has picked any. */
  selection: { startDate: IsoDate; endDate: IsoDate } | null;
}

/** What the listing form wants done with the photo when it is saved. */
export type ToolPhotoChange = { kind: "keep" } | { kind: "remove" } | { kind: "replace"; file: File };

export interface ToolSubmission {
  details: ToolDetails;
  photo: ToolPhotoChange;
}

export interface SaveListingRequest extends ToolSubmission {
  toolId: Id<"tools">;
  isListed: boolean;
}
