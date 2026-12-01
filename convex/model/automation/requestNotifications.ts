import { internal } from "../../_generated/api";
import type { Doc } from "../../_generated/dataModel";
import type { MutationCtx } from "../../_generated/server";
import type { LoanActor } from "../loans/types";
import { MAX_DELIVERY_ATTEMPTS } from "./constants";
import { findEventByKey, insertEvent, truncateDetail } from "./events";
import {
  buildRequestNotificationPayload,
  describeQueuedNotification,
  describeSentNotification,
  recipientPartyFor,
  requestNotificationKey,
} from "./notificationPayload";
import type { DeliveryAttempt, RequestNotificationPayload } from "./types";
import { retryDelayMs } from "./webhookDelivery";

/**
 * Called inside the mutation that changed the loan, so the event row and the
 * scheduled delivery commit together with the status change, or not at all.
 */
export async function queueRequestNotification(
  ctx: MutationCtx,
  loan: Doc<"loans">,
  actor: LoanActor,
  now: number,
): Promise<void> {
  const idempotencyKey = requestNotificationKey(loan._id, loan.status);
  // The state machine never revisits a status, so this only matters if a caller is wrong.
  if (await findEventByKey(ctx, idempotencyKey)) return;
  const payload = await loadPayload(ctx, loan, actor, now);
  const eventId = await insertEvent(ctx, {
    loanId: loan._id,
    kind: "request_notification",
    status: "pending",
    idempotencyKey,
    detail: describeQueuedNotification(payload),
    attempts: 0,
    now,
  });
  await ctx.scheduler.runAfter(0, internal.notifications.deliverRequestNotification, { eventId, payload, attempt: 1 });
}

async function loadPayload(
  ctx: MutationCtx,
  loan: Doc<"loans">,
  actor: LoanActor,
  now: number,
): Promise<RequestNotificationPayload> {
  const [lender, borrower] = await Promise.all([ctx.db.get(loan.lenderId), ctx.db.get(loan.borrowerId)]);
  if (!lender || !borrower) throw new Error(`Loan ${loan._id} points at a missing user.`);
  return buildRequestNotificationPayload(loan, recipientPartyFor(actor), { lender, borrower }, now);
}

/** Records one delivery attempt on the event row and, when worth it, schedules the next one. */
export async function recordDeliveryAttempt(ctx: MutationCtx, attempt: DeliveryAttempt, now: number): Promise<void> {
  const { eventId, payload, outcome } = attempt;
  if (outcome.delivered) {
    await ctx.db.patch(eventId, sentFields(payload, attempt.attempt, now));
    return;
  }
  if (outcome.retryable && attempt.attempt < MAX_DELIVERY_ATTEMPTS) {
    await scheduleRetry(ctx, attempt, now);
    return;
  }
  console.error(`Request notification ${payload.eventId} failed for good: ${outcome.detail}`);
  await ctx.db.patch(eventId, {
    status: "failed",
    attempts: attempt.attempt,
    detail: truncateDetail(`Notification failed after ${attempt.attempt} attempt(s): ${outcome.detail}`),
    updatedAt: now,
  });
}

async function scheduleRetry(ctx: MutationCtx, attempt: DeliveryAttempt, now: number): Promise<void> {
  const delayMs = retryDelayMs(attempt.attempt);
  const detail = `Attempt ${attempt.attempt} of ${MAX_DELIVERY_ATTEMPTS} failed (${attempt.outcome.detail}). Retrying in ${Math.round(delayMs / 1000)}s.`;
  console.warn(`Request notification ${attempt.payload.eventId}: ${detail}`);
  await ctx.db.patch(attempt.eventId, {
    status: "retrying",
    attempts: attempt.attempt,
    detail: truncateDetail(detail),
    updatedAt: now,
  });
  await ctx.scheduler.runAfter(delayMs, internal.notifications.deliverRequestNotification, {
    eventId: attempt.eventId,
    payload: attempt.payload,
    attempt: attempt.attempt + 1,
  });
}

function sentFields(
  payload: RequestNotificationPayload,
  attempts: number,
  now: number,
): Partial<Doc<"automationEvents">> {
  return { status: "sent", attempts, detail: describeSentNotification(payload), updatedAt: now };
}
