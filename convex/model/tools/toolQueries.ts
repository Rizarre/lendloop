import type { Doc, Id } from "../../_generated/dataModel";
import type { QueryCtx } from "../../_generated/server";
import type { IsoDate } from "../../lib/dates/types";
import { listApprovedLoans } from "../loans/loanQueries";
import { deriveAvailability } from "./availability";
import { BROWSE_TOOL_LIMIT, PUBLIC_TOOL_LIMIT } from "./catalog";
import { toPublicToolView } from "./toolViews";
import type { PublicToolView, ToolCategory } from "./types";

export async function listListedTools(ctx: QueryCtx, category: ToolCategory | undefined): Promise<Doc<"tools">[]> {
  return await ctx.db
    .query("tools")
    .withIndex("by_listed_and_category", (q) =>
      category ? q.eq("isListed", true).eq("category", category) : q.eq("isListed", true),
    )
    .take(BROWSE_TOOL_LIMIT);
}

/** Listed tools that are free today, reduced to name and category. */
export async function listAvailablePublicTools(ctx: QueryCtx, today: IsoDate): Promise<PublicToolView[]> {
  const listed = ctx.db.query("tools").withIndex("by_listed_and_category", (q) => q.eq("isListed", true));
  const available: PublicToolView[] = [];
  for await (const tool of listed) {
    if (available.length >= PUBLIC_TOOL_LIMIT) break;
    if (await isAvailableToday(ctx, tool._id, today)) available.push(toPublicToolView(tool));
  }
  return available.sort((first, second) => first.name.localeCompare(second.name));
}

async function isAvailableToday(ctx: QueryCtx, toolId: Id<"tools">, today: IsoDate): Promise<boolean> {
  const approvedLoans = await listApprovedLoans(ctx, toolId);
  return deriveAvailability(approvedLoans, today).state === "available";
}
