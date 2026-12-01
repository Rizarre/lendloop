import { REMINDER_REPORT_STATUSES } from "./constants";
import type { ReminderReport, ReminderReportStatus } from "./types";

type JsonRecord = Record<string, string | number | boolean | null | object>;

/** Parses the body n8n posts to /reminder-status. Returns null for anything malformed. */
export function parseReminderReport(rawBody: string): ReminderReport | null {
  const body = parseJsonObject(rawBody);
  if (!body) return null;
  const { idempotencyKey, loanId, status, detail } = body;
  if (typeof idempotencyKey !== "string" || typeof loanId !== "string") return null;
  if (!isReportStatus(status)) return null;
  if (detail !== undefined && typeof detail !== "string") return null;
  return { idempotencyKey, loanId, status, detail };
}

function parseJsonObject(rawBody: string): JsonRecord | null {
  try {
    const parsed: JsonRecord | null = JSON.parse(rawBody);
    return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null; // Malformed JSON is the caller's 400, not an exception.
  }
}

function isReportStatus(value: JsonRecord[string] | undefined): value is ReminderReportStatus {
  return typeof value === "string" && (REMINDER_REPORT_STATUSES as readonly string[]).includes(value);
}
