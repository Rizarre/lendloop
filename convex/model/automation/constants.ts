export const AUTOMATION_KINDS = ["request_notification", "overdue_reminder"] as const;

export const AUTOMATION_STATUSES = ["pending", "retrying", "sent", "failed"] as const;

/** What n8n may report back for an overdue reminder. */
export const REMINDER_REPORT_STATUSES = ["sent", "failed"] as const;

export const MAX_DELIVERY_ATTEMPTS = 5;
export const RETRY_BASE_DELAY_MS = 30_000;
export const RETRY_MAX_DELAY_MS = 10 * 60_000;
export const WEBHOOK_TIMEOUT_MS = 10_000;

/** 408 and 429 mean "try later"; every other 4xx means the request itself is wrong and a retry cannot help. */
export const RETRYABLE_CLIENT_STATUSES: readonly number[] = [408, 429];

/** Event details are shown in the app, so text that n8n or a remote server sends us is cut to this length. */
export const MAX_DETAIL_LENGTH = 280;

export const ACTIVITY_PER_LOAN = 3;
export const MAX_REMINDERS_PER_RUN = 100;
export const MAX_REMINDER_REPORT_BYTES = 4096;

export const REQUEST_NOTIFICATION_KEY_PREFIX = "request_notification";
export const OVERDUE_REMINDER_KEY_PREFIX = "overdue_reminder";

export const ENV_REQUEST_WEBHOOK_URL = "N8N_REQUEST_WEBHOOK_URL";
export const ENV_WEBHOOK_SECRET = "LENDLOOP_WEBHOOK_SECRET";
