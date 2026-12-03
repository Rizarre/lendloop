import type { Doc } from "../../_generated/dataModel";
import type { QueryCtx } from "../../_generated/server";
import type { IsoDate } from "../../lib/dates/types";
import { listRecentActivity } from "../automation/events";
import { photoUrlOfTool } from "../tools/toolPhotos";
import { createUserLookup, type UserLookup } from "../users/userLookup";
import type { LoanView } from "./types";

export function isLoanOverdue(loan: Pick<Doc<"loans">, "status" | "endDate">, today: IsoDate): boolean {
  return loan.status === "approved" && loan.endDate < today;
}

export async function toLoanViews(ctx: QueryCtx, loans: Doc<"loans">[], today: IsoDate): Promise<LoanView[]> {
  const lookupUser = createUserLookup(ctx);
  return await Promise.all(loans.map((loan) => toLoanView(ctx, loan, lookupUser, today)));
}

async function toLoanView(
  ctx: QueryCtx,
  loan: Doc<"loans">,
  lookupUser: UserLookup,
  today: IsoDate,
): Promise<LoanView> {
  const [lender, borrower, activity, toolPhotoUrl] = await Promise.all([
    lookupUser(loan.lenderId),
    lookupUser(loan.borrowerId),
    listRecentActivity(ctx, loan._id),
    photoUrlOfTool(ctx, loan.toolId),
  ]);
  return {
    _id: loan._id,
    toolId: loan.toolId,
    toolName: loan.toolName,
    toolPhotoUrl,
    status: loan.status,
    startDate: loan.startDate,
    endDate: loan.endDate,
    requestedAt: loan.requestedAt,
    lenderName: lender.name,
    borrowerName: borrower.name,
    isOverdue: isLoanOverdue(loan, today),
    declineReason: loan.declineReason ?? null,
    activity,
  };
}
