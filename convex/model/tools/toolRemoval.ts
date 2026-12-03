import type { Doc } from "../../_generated/dataModel";
import type { MutationCtx } from "../../_generated/server";
import { ToolOnLoanError } from "../../lib/errors/errors";
import { listApprovedLoans, listOpenRequests } from "../loans/loanQueries";
import { declineRequests } from "../loans/loanTransitions";

/**
 * Shared by "delete my listing" and the admin's "remove listing". Refusing while
 * a loan is approved keeps every live loan pointing at a real tool; pending
 * requests are declined so their borrowers hear about it instead of waiting.
 * The photo goes with the listing: nothing a neighbor uploaded outlives it.
 */
export async function removeTool(ctx: MutationCtx, tool: Doc<"tools">, now: number): Promise<void> {
  const approvedLoans = await listApprovedLoans(ctx, tool._id);
  if (approvedLoans.length > 0) throw new ToolOnLoanError();
  await declineRequests(ctx, await listOpenRequests(ctx, tool._id), "listing_removed", now);
  await ctx.db.delete(tool._id);
  if (tool.photoId) await ctx.storage.delete(tool.photoId);
}
