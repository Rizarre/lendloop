import type { Infer } from "convex/values";
import type { Id } from "../../_generated/dataModel";
import type { IsoDate } from "../../lib/dates/types";
import type { AUTOMATION_KINDS, AUTOMATION_STATUSES, REMINDER_REPORT_STATUSES } from "./constants";
import type { requestNotificationPayloadValidator } from "./validators";

export type AutomationKind = (typeof AUTOMATION_KINDS)[number];
export type AutomationStatus = (typeof AUTOMATION_STATUSES)[number];
export type ReminderReportStatus = (typeof REMINDER_REPORT_STATUSES)[number];

export type RequestNotificationPayload = Infer<typeof requestNotificationPayloadValidator>;

/** One line of "recent automation activity" on a loan card. */
export interface AutomationActivityView {
  kind: AutomationKind;
  status: AutomationStatus;
  detail: string;
  attempts: number;
  updatedAt: number;
}

/** One finished attempt to hand a request notification to n8n. */
export interface DeliveryAttempt {
  eventId: Id<"automationEvents">;
  payload: RequestNotificationPayload;
  attempt: number;
  outcome: DeliveryOutcome;
}

export interface OutboundWebhookConfig {
  url: string;
  secret: string;
}

/** The result of one POST to n8n, already classified so the caller only decides what to record. */
export type DeliveryOutcome =
  | { delivered: true; detail: string }
  | { delivered: false; retryable: boolean; detail: string };

/** One overdue loan as n8n needs it to send a reminder, and nothing more. */
export interface OverdueReminderItem {
  loanId: string;
  idempotencyKey: string;
  toolName: string;
  endDate: IsoDate;
  daysOverdue: number;
  borrowerName: string;
  borrowerEmail: string | null;
}

export interface OverdueReminderBatch {
  date: IsoDate;
  count: number;
  loans: OverdueReminderItem[];
}

export interface ReminderReport {
  idempotencyKey: string;
  loanId: string;
  status: ReminderReportStatus;
  detail?: string;
}

/** `duplicate` is a successful no-op: a retry of a report we already have. */
export type ReminderReportOutcome =
  | { outcome: "recorded" | "updated" | "duplicate" }
  | { outcome: "rejected"; reason: "unknown_loan" | "key_mismatch" };
