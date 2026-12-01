export const LOAN_STATUSES = ["requested", "approved", "declined", "returned", "cancelled"] as const;

export const LOAN_ACTIONS = ["approve", "decline", "cancel", "markReturned"] as const;

export const LOAN_PARTIES = ["lender", "borrower"] as const;

export const DECLINE_REASONS = ["declined_by_lender", "dates_unavailable", "listing_removed"] as const;

export const MAX_LOAN_DAYS = 30;

/** How far ahead a neighbor may book, so the calendar does not fill with speculative requests. */
export const MAX_BOOKING_LEAD_DAYS = 90;

/**
 * Dates are compared in UTC, but a neighbor picks "today" in their own time zone,
 * which can be one calendar day behind UTC. Allowing one day keeps that valid.
 */
export const START_DATE_GRACE_DAYS = 1;

export const LOAN_LIST_LIMIT = 100;
