import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { ACTIVITY_PER_LOAN, MAX_DETAIL_LENGTH } from "./constants";
import type { AutomationActivityView, AutomationKind, AutomationStatus } from "./types";

interface NewAutomationEvent {
  loanId: Id<"loans">;
  kind: AutomationKind;
  status: AutomationStatus;
  idempotencyKey: string;
  detail: string;
  attempts: number;
  now: number;
}

export async function findEventByKey(
  ctx: QueryCtx,
  idempotencyKey: string,
): Promise<Doc<"automationEvents"> | null> {
  return await ctx.db
    .query("automationEvents")
    .withIndex("by_idempotency_key", (q) => q.eq("idempotencyKey", idempotencyKey))
    .unique();
}

export async function insertEvent(ctx: MutationCtx, event: NewAutomationEvent): Promise<Id<"automationEvents">> {
  const { now, ...fields } = event;
  return await ctx.db.insert("automationEvents", {
    ...fields,
    detail: truncateDetail(fields.detail),
    createdAt: now,
    updatedAt: now,
  });
}

export async function listRecentActivity(ctx: QueryCtx, loanId: Id<"loans">): Promise<AutomationActivityView[]> {
  const events = await ctx.db
    .query("automationEvents")
    .withIndex("by_loan", (q) => q.eq("loanId", loanId))
    .order("desc")
    .take(ACTIVITY_PER_LOAN);
  return events.map(toActivityView);
}

export function truncateDetail(detail: string): string {
  return detail.length > MAX_DETAIL_LENGTH ? `${detail.slice(0, MAX_DETAIL_LENGTH - 1)}…` : detail;
}

function toActivityView(event: Doc<"automationEvents">): AutomationActivityView {
  const { kind, status, detail, attempts, updatedAt } = event;
  return { kind, status, detail, attempts, updatedAt };
}
