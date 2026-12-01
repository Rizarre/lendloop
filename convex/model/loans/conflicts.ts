import type { Doc, Id } from "../../_generated/dataModel";
import type { QueryCtx } from "../../_generated/server";
import { rangesOverlap } from "../../lib/dates/isoDates";
import type { DateRange } from "../../lib/dates/types";
import { DatesUnavailableError, InvalidInputError } from "../../lib/errors/errors";
import { listLoansByToolAndStatus } from "./loanQueries";
import type { LoanStatus } from "./types";

export async function findOverlappingLoans(
  ctx: QueryCtx,
  toolId: Id<"tools">,
  status: LoanStatus,
  range: DateRange,
): Promise<Doc<"loans">[]> {
  const loans = await listLoansByToolAndStatus(ctx, toolId, status);
  return loans.filter((loan) => rangesOverlap(loan, range));
}

/** The core double-booking guard. Mutations run as serializable transactions, so two approvals cannot race past it. */
export async function assertNoApprovedOverlap(
  ctx: QueryCtx,
  toolId: Id<"tools">,
  range: DateRange,
  ignoreLoanId?: Id<"loans">,
): Promise<void> {
  const overlapping = await findOverlappingLoans(ctx, toolId, "approved", range);
  if (overlapping.some((loan) => loan._id !== ignoreLoanId)) throw new DatesUnavailableError();
}

export async function assertNoDuplicateRequest(
  ctx: QueryCtx,
  toolId: Id<"tools">,
  borrowerId: Id<"users">,
  range: DateRange,
): Promise<void> {
  const pending = await findOverlappingLoans(ctx, toolId, "requested", range);
  if (pending.some((loan) => loan.borrowerId === borrowerId)) {
    throw new InvalidInputError("You already have a pending request for this tool on those dates.");
  }
}
