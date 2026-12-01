import type { Doc } from "../../_generated/dataModel";
import type { LoanActor, LoanParty, LoanStatus } from "../loans/types";
import { REQUEST_NOTIFICATION_KEY_PREFIX } from "./constants";
import type { RequestNotificationPayload } from "./types";

interface LoanParticipants {
  lender: Doc<"users">;
  borrower: Doc<"users">;
}

const CHANGE_PHRASES: Record<LoanStatus, string> = {
  requested: "the new request",
  approved: "the approval",
  declined: "the decline",
  cancelled: "the cancellation",
  returned: "the return",
};

/** A loan reaches each status at most once, so loan id plus status names one notification for good. */
export function requestNotificationKey(loanId: string, status: LoanStatus): string {
  return `${REQUEST_NOTIFICATION_KEY_PREFIX}:${loanId}:${status}`;
}

/** The person who did not cause the change is the one who needs to hear about it. */
export function recipientPartyFor(actor: LoanActor): LoanParty {
  return actor === "borrower" ? "lender" : "borrower";
}

export function buildRequestNotificationPayload(
  loan: Doc<"loans">,
  recipientParty: LoanParty,
  participants: LoanParticipants,
  occurredAtMs: number,
): RequestNotificationPayload {
  const recipient = participants[recipientParty];
  const counterpart = recipientParty === "lender" ? participants.borrower : participants.lender;
  return {
    eventId: requestNotificationKey(loan._id, loan.status),
    loanId: loan._id,
    status: loan.status,
    reason: loan.declineReason ?? null,
    recipientRole: recipientParty,
    recipientName: recipient.name,
    recipientEmail: recipient.email ?? null,
    counterpartName: counterpart.name,
    toolName: loan.toolName,
    startDate: loan.startDate,
    endDate: loan.endDate,
    occurredAt: new Date(occurredAtMs).toISOString(),
  };
}

export function describeQueuedNotification(payload: RequestNotificationPayload): string {
  return `Notifying the ${payload.recipientRole} about ${CHANGE_PHRASES[payload.status]}`;
}

export function describeSentNotification(payload: RequestNotificationPayload): string {
  return `Notified the ${payload.recipientRole} about ${CHANGE_PHRASES[payload.status]}`;
}
