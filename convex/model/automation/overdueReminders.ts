import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { daysBetween, isIsoDate } from "../../lib/dates/isoDates";
import type { IsoDate } from "../../lib/dates/types";
import { createUserLookup, type UserLookup } from "../users/userLookup";
import { MAX_REMINDERS_PER_RUN, OVERDUE_REMINDER_KEY_PREFIX } from "./constants";
import { findEventByKey, insertEvent, truncateDetail } from "./events";
import type { OverdueReminderBatch, OverdueReminderItem, ReminderReport, ReminderReportOutcome } from "./types";

const DEFAULT_DETAIL = { sent: "Reminder sent to the borrower", failed: "Reminder could not be sent" } as const;

/** One reminder per loan per day: the date in the key is what makes a same-day retry a duplicate. */
export function overdueReminderKey(loanId: string, date: IsoDate): string {
  return `${OVERDUE_REMINDER_KEY_PREFIX}:${loanId}:${date}`;
}

export function isOverdueReminderKeyFor(idempotencyKey: string, loanId: string): boolean {
  const prefix = `${OVERDUE_REMINDER_KEY_PREFIX}:${loanId}:`;
  return idempotencyKey.startsWith(prefix) && isIsoDate(idempotencyKey.slice(prefix.length));
}

/** Approved loans whose end date has passed and that have not had a reminder sent today. */
export async function listOverdueReminders(ctx: QueryCtx, today: IsoDate): Promise<OverdueReminderBatch> {
  const overdueLoans = ctx.db
    .query("loans")
    .withIndex("by_status_and_end_date", (q) => q.eq("status", "approved").lt("endDate", today));
  const lookupUser = createUserLookup(ctx);
  const items: OverdueReminderItem[] = [];
  for await (const loan of overdueLoans) {
    if (items.length >= MAX_REMINDERS_PER_RUN) break;
    const idempotencyKey = overdueReminderKey(loan._id, today);
    const existing = await findEventByKey(ctx, idempotencyKey);
    if (existing?.status === "sent") continue;
    items.push(await toReminderItem(loan, idempotencyKey, today, lookupUser));
  }
  return { date: today, count: items.length, loans: items };
}

async function toReminderItem(
  loan: Doc<"loans">,
  idempotencyKey: string,
  today: IsoDate,
  lookupUser: UserLookup,
): Promise<OverdueReminderItem> {
  const borrower = await lookupUser(loan.borrowerId);
  return {
    loanId: loan._id,
    idempotencyKey,
    toolName: loan.toolName,
    endDate: loan.endDate,
    daysOverdue: daysBetween(loan.endDate, today),
    borrowerName: borrower.name,
    borrowerEmail: borrower.email ?? null,
  };
}

/**
 * Idempotent write-back from n8n. The first report for a key creates the event;
 * repeating it changes nothing; a later "sent" may replace an earlier "failed"
 * (n8n retried and got through), but nothing replaces "sent".
 */
export async function recordReminderReport(
  ctx: MutationCtx,
  report: ReminderReport,
  now: number,
): Promise<ReminderReportOutcome> {
  const loanId = ctx.db.normalizeId("loans", report.loanId);
  const loan = loanId ? await ctx.db.get(loanId) : null;
  if (!loan) return { outcome: "rejected", reason: "unknown_loan" };
  if (!isOverdueReminderKeyFor(report.idempotencyKey, loan._id)) return { outcome: "rejected", reason: "key_mismatch" };
  const existing = await findEventByKey(ctx, report.idempotencyKey);
  if (!existing) return await insertReminderEvent(ctx, loan._id, report, now);
  if (existing.status === "sent" || existing.status === report.status) return { outcome: "duplicate" };
  await ctx.db.patch(existing._id, {
    status: report.status,
    detail: reportDetail(report),
    attempts: existing.attempts + 1,
    updatedAt: now,
  });
  return { outcome: "updated" };
}

async function insertReminderEvent(
  ctx: MutationCtx,
  loanId: Id<"loans">,
  report: ReminderReport,
  now: number,
): Promise<ReminderReportOutcome> {
  await insertEvent(ctx, {
    loanId,
    kind: "overdue_reminder",
    status: report.status,
    idempotencyKey: report.idempotencyKey,
    detail: reportDetail(report),
    attempts: 1,
    now,
  });
  return { outcome: "recorded" };
}

function reportDetail(report: ReminderReport): string {
  const detail = report.detail?.trim();
  return truncateDetail(detail || DEFAULT_DETAIL[report.status]);
}
