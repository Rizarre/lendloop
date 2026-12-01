import type { Doc, Id } from "../../_generated/dataModel";
import type { QueryCtx } from "../../_generated/server";
import type { IsoDate } from "../../lib/dates/types";
import type { UserLookup } from "../users/userLookup";
import { listApprovedLoans, listOpenRequests } from "../loans/loanQueries";
import { bookedRanges, deriveAvailability } from "./availability";
import type { AdminToolView, BrowseToolView, MyToolView, OwnerSummary, PublicToolView, ToolDetails } from "./types";

export function toPublicToolView(tool: Doc<"tools">): PublicToolView {
  return { name: tool.name, category: tool.category };
}

export async function toBrowseToolView(
  ctx: QueryCtx,
  tool: Doc<"tools">,
  viewerId: Id<"users">,
  lookupUser: UserLookup,
  today: IsoDate,
): Promise<BrowseToolView> {
  const [approvedLoans, owner] = await Promise.all([listApprovedLoans(ctx, tool._id), lookupUser(tool.ownerId)]);
  return {
    _id: tool._id,
    ...pickDetails(tool),
    owner: toOwnerSummary(owner),
    isMine: tool.ownerId === viewerId,
    availability: deriveAvailability(approvedLoans, today),
    bookedRanges: bookedRanges(approvedLoans),
  };
}

export async function toMyToolView(ctx: QueryCtx, tool: Doc<"tools">, today: IsoDate): Promise<MyToolView> {
  const [approvedLoans, openRequests] = await Promise.all([
    listApprovedLoans(ctx, tool._id),
    listOpenRequests(ctx, tool._id),
  ]);
  return {
    _id: tool._id,
    ...pickDetails(tool),
    isListed: tool.isListed,
    availability: deriveAvailability(approvedLoans, today),
    openRequestCount: openRequests.length,
  };
}

export async function toAdminToolView(tool: Doc<"tools">, lookupUser: UserLookup): Promise<AdminToolView> {
  const owner = await lookupUser(tool.ownerId);
  return {
    _id: tool._id,
    name: tool.name,
    category: tool.category,
    isListed: tool.isListed,
    owner: toOwnerSummary(owner),
  };
}

function toOwnerSummary(owner: Doc<"users">): OwnerSummary {
  return { name: owner.name, trustedLender: owner.trustedLender };
}

function pickDetails({ name, category, condition, description }: Doc<"tools">): ToolDetails {
  return { name, category, condition, description };
}
