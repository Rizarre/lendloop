import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx } from "../../_generated/server";
import { todayUtc } from "../../lib/dates/isoDates";
import type { DateRange } from "../../lib/dates/types";
import { ForbiddenError, InvalidInputError } from "../../lib/errors/errors";
import { queueRequestNotification } from "../automation/requestNotifications";
import { assertNoApprovedOverlap, assertNoDuplicateRequest } from "./conflicts";
import { assertValidRequestDates } from "./requestDates";

export async function createLoanRequest(
  ctx: MutationCtx,
  borrower: Doc<"users">,
  tool: Doc<"tools">,
  range: DateRange,
  now: number,
): Promise<Id<"loans">> {
  assertBorrowable(tool, borrower);
  assertValidRequestDates(range, todayUtc(now));
  await assertNoApprovedOverlap(ctx, tool._id, range);
  await assertNoDuplicateRequest(ctx, tool._id, borrower._id, range);
  const loanId = await ctx.db.insert("loans", {
    toolId: tool._id,
    toolName: tool.name,
    lenderId: tool.ownerId,
    borrowerId: borrower._id,
    startDate: range.startDate,
    endDate: range.endDate,
    status: "requested",
    requestedAt: now,
    updatedAt: now,
  });
  await notifyLenderOfRequest(ctx, loanId, now);
  return loanId;
}

function assertBorrowable(tool: Doc<"tools">, borrower: Doc<"users">): void {
  if (tool.ownerId === borrower._id) throw new ForbiddenError("You can't borrow your own tool.");
  if (!tool.isListed) throw new InvalidInputError("This tool is not listed for lending right now.");
}

async function notifyLenderOfRequest(ctx: MutationCtx, loanId: Id<"loans">, now: number): Promise<void> {
  const loan = await ctx.db.get(loanId);
  if (!loan) throw new Error(`Loan ${loanId} vanished inside its own transaction.`);
  await queueRequestNotification(ctx, loan, "borrower", now);
}
