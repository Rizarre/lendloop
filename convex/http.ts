import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { handleOverdueLoans, handleReminderStatus } from "./model/automation/reminderEndpoints";

// n8n → Convex. Both routes require a valid HMAC signature (see model/automation/signedRequests.ts).
const http = httpRouter();

http.route({ path: "/overdue-loans", method: "GET", handler: httpAction(handleOverdueLoans) });
http.route({ path: "/reminder-status", method: "POST", handler: httpAction(handleReminderStatus) });

export default http;
