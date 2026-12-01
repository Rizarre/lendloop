import { v } from "convex/values";
import { literalUnion } from "../../lib/validators";
import { LOAN_PARTIES } from "../loans/constants";
import { declineReasonValidator, loanStatusValidator } from "../loans/validators";
import { AUTOMATION_KINDS, AUTOMATION_STATUSES, REMINDER_REPORT_STATUSES } from "./constants";

export const automationKindValidator = literalUnion(AUTOMATION_KINDS);
export const automationStatusValidator = literalUnion(AUTOMATION_STATUSES);
export const reminderReportStatusValidator = literalUnion(REMINDER_REPORT_STATUSES);

/**
 * Everything n8n receives about a request change. Deliberately flat and small:
 * the recipient's name and email, the other person's first name, the tool name
 * and the dates. No ids of people, no descriptions, no counterpart contact details.
 */
export const requestNotificationPayloadValidator = v.object({
  eventId: v.string(),
  loanId: v.string(),
  status: loanStatusValidator,
  reason: v.union(declineReasonValidator, v.null()),
  recipientRole: literalUnion(LOAN_PARTIES),
  recipientName: v.string(),
  recipientEmail: v.union(v.string(), v.null()),
  counterpartName: v.string(),
  toolName: v.string(),
  startDate: v.string(),
  endDate: v.string(),
  occurredAt: v.string(),
});

export const deliveryOutcomeValidator = v.union(
  v.object({ delivered: v.literal(true), detail: v.string() }),
  v.object({ delivered: v.literal(false), retryable: v.boolean(), detail: v.string() }),
);

export const reminderReportValidator = {
  idempotencyKey: v.string(),
  loanId: v.string(),
  status: reminderReportStatusValidator,
  detail: v.optional(v.string()),
};
