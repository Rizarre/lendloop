import type { Doc } from "../../_generated/dataModel";
import type { MutationCtx } from "../../_generated/server";
import { todayUtc } from "../../lib/dates/isoDates";
import { queueRequestNotification } from "../automation/requestNotifications";
import { assertNoApprovedOverlap, findOverlappingLoans } from "./conflicts";
import { resolveTransition } from "./stateMachine";
import type { DeclineReason, LoanAction, LoanParticipation, LoanStatusChange } from "./types";

type SimpleLoanAction = Exclude<LoanAction, "approve">;

const DECLINE_REASON_BY_ACTION: Partial<Record<LoanAction, DeclineReason>> = {
  decline: "declined_by_lender",
};

/** The single write path for a loan's status: patch it, then tell the other participant. */
export async function changeLoanStatus(
  ctx: MutationCtx,
  loan: Doc<"loans">,
  change: LoanStatusChange,
): Promise<Doc<"loans">> {
  const fields = { status: change.status, declineReason: change.declineReason, updatedAt: change.at };
  await ctx.db.patch(loan._id, fields);
  const changed = { ...loan, ...fields };
  await queueRequestNotification(ctx, changed, change.actor, change.at);
  return changed;
}

/** Decline, cancel and mark returned need nothing beyond the state machine's checks. */
export async function transitionLoan(
  ctx: MutationCtx,
  { loan, party }: LoanParticipation,
  action: SimpleLoanAction,
  now: number,
): Promise<void> {
  const status = resolveTransition({ action, loan, actorParty: party, today: todayUtc(now) });
  await changeLoanStatus(ctx, loan, { status, actor: party, at: now, declineReason: DECLINE_REASON_BY_ACTION[action] });
}

/**
 * Approving re-checks for a double booking (another request for the same dates
 * may have been approved since this one was made), then declines the other
 * pending requests those dates now rule out, so the lender's queue stays honest.
 */
export async function approveLoan(ctx: MutationCtx, { loan, party }: LoanParticipation, now: number): Promise<void> {
  const status = resolveTransition({ action: "approve", loan, actorParty: party, today: todayUtc(now) });
  await assertNoApprovedOverlap(ctx, loan.toolId, loan);
  const approved = await changeLoanStatus(ctx, loan, { status, actor: party, at: now });
  const clashing = await findOverlappingLoans(ctx, approved.toolId, "requested", approved);
  await declineRequests(ctx, clashing, "dates_unavailable", now);
}

export async function declineRequests(
  ctx: MutationCtx,
  requests: Doc<"loans">[],
  reason: DeclineReason,
  now: number,
): Promise<void> {
  for (const request of requests) {
    await changeLoanStatus(ctx, request, { status: "declined", actor: "system", at: now, declineReason: reason });
  }
}
