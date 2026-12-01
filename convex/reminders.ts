import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import { listOverdueReminders, recordReminderReport } from "./model/automation/overdueReminders";
import { reminderReportValidator } from "./model/automation/validators";

// Internal only: reached through the signed HTTP endpoints in http.ts, never from a client.

export const listDue = internalQuery({
  args: { today: v.string() },
  handler: async (ctx, { today }) => await listOverdueReminders(ctx, today),
});

export const recordStatus = internalMutation({
  args: reminderReportValidator,
  handler: async (ctx, report) => await recordReminderReport(ctx, report, Date.now()),
});
