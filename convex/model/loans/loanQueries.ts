import type { Doc, Id } from "../../_generated/dataModel";
import type { QueryCtx } from "../../_generated/server";
import type { LoanStatus } from "./types";

export async function listLoansByToolAndStatus(
  ctx: QueryCtx,
  toolId: Id<"tools">,
  status: LoanStatus,
): Promise<Doc<"loans">[]> {
  return await ctx.db
    .query("loans")
    .withIndex("by_tool_and_status", (q) => q.eq("toolId", toolId).eq("status", status))
    .collect();
}

export async function listOpenRequests(ctx: QueryCtx, toolId: Id<"tools">): Promise<Doc<"loans">[]> {
  return await listLoansByToolAndStatus(ctx, toolId, "requested");
}

export async function listApprovedLoans(ctx: QueryCtx, toolId: Id<"tools">): Promise<Doc<"loans">[]> {
  return await listLoansByToolAndStatus(ctx, toolId, "approved");
}
