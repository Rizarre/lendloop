import { internal } from "../../_generated/api";
import type { ActionCtx } from "../../_generated/server";
import { todayUtc } from "../../lib/dates/isoDates";
import { jsonResponse } from "../../lib/http/responses";
import { MAX_REMINDER_REPORT_BYTES } from "./constants";
import { parseReminderReport } from "./reminderReportParsing";
import { rejectUnsignedRequest } from "./signedRequests";
import type { ReminderReportOutcome } from "./types";

const HTTP_OK = 200;
const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;
const HTTP_PAYLOAD_TOO_LARGE = 413;

/** GET /overdue-loans: what the daily n8n run needs to remind each borrower. */
export async function handleOverdueLoans(ctx: ActionCtx, request: Request): Promise<Response> {
  const now = Date.now();
  const rejection = await rejectUnsignedRequest(request, await request.text(), now);
  if (rejection) return rejection;
  const batch = await ctx.runQuery(internal.reminders.listDue, { today: todayUtc(now) });
  return jsonResponse(HTTP_OK, batch);
}

/** POST /reminder-status: n8n reports one reminder. Safe to retry with the same idempotency key. */
export async function handleReminderStatus(ctx: ActionCtx, request: Request): Promise<Response> {
  const now = Date.now();
  const rawBody = await request.text();
  if (byteLength(rawBody) > MAX_REMINDER_REPORT_BYTES)
    return jsonResponse(HTTP_PAYLOAD_TOO_LARGE, { error: "body_too_large" });
  const rejection = await rejectUnsignedRequest(request, rawBody, now);
  if (rejection) return rejection;
  const report = parseReminderReport(rawBody);
  if (!report) return jsonResponse(HTTP_BAD_REQUEST, { error: "invalid_body" });
  const result = await ctx.runMutation(internal.reminders.recordStatus, report);
  return toReportResponse(result);
}

function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

function toReportResponse(result: ReminderReportOutcome): Response {
  if (result.outcome !== "rejected") return jsonResponse(HTTP_OK, result);
  const status = result.reason === "unknown_loan" ? HTTP_NOT_FOUND : HTTP_BAD_REQUEST;
  return jsonResponse(status, { error: result.reason });
}
