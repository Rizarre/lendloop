import { ForbiddenError, InvalidTransitionError } from "../../lib/errors/errors";
import type { LoanAction, LoanStatus, LoanTransitionRule, TransitionRequest } from "./types";

/**
 * The whole loan lifecycle in one table. A loan only moves along these edges,
 * and only the named participant may move it:
 *
 *   requested ──approve──▶ approved ──markReturned──▶ returned
 *       │                     │
 *       ├──decline──▶ declined │
 *       └──cancel───▶ cancelled ◀──cancel (before it starts)
 */
export const LOAN_TRANSITIONS: Record<LoanAction, LoanTransitionRule> = {
  approve: { from: ["requested"], to: "approved", actor: "lender" },
  decline: { from: ["requested"], to: "declined", actor: "lender" },
  cancel: { from: ["requested", "approved"], to: "cancelled", actor: "borrower" },
  markReturned: { from: ["approved"], to: "returned", actor: "lender" },
};

const ACTION_LABELS: Record<LoanAction, string> = {
  approve: "approve",
  decline: "decline",
  cancel: "cancel",
  markReturned: "mark as returned",
};

/** Returns the status the loan moves to, or throws if the action is not allowed right now. */
export function resolveTransition(request: TransitionRequest): LoanStatus {
  const rule = LOAN_TRANSITIONS[request.action];
  assertActorAllowed(rule, request);
  assertStatusAllowed(rule, request);
  assertTimingAllowed(request);
  return rule.to;
}

function assertActorAllowed(rule: LoanTransitionRule, { action, actorParty }: TransitionRequest): void {
  if (rule.actor !== actorParty) {
    throw new ForbiddenError(`Only the ${rule.actor} can ${ACTION_LABELS[action]} this loan.`);
  }
}

function assertStatusAllowed(rule: LoanTransitionRule, { action, loan }: TransitionRequest): void {
  if (!rule.from.includes(loan.status)) {
    throw new InvalidTransitionError(`You can't ${ACTION_LABELS[action]} a loan that is ${loan.status}.`);
  }
}

function assertTimingAllowed(request: TransitionRequest): void {
  const violation = findTimingViolation(request);
  if (violation) throw new InvalidTransitionError(violation);
}

function findTimingViolation({ action, loan, today }: TransitionRequest): string | null {
  if (action === "approve" && loan.endDate < today) {
    return "The requested dates have already passed.";
  }
  if (action === "cancel" && loan.status === "approved" && loan.startDate <= today) {
    return "This loan has started. Ask the lender to mark it returned instead.";
  }
  if (action === "markReturned" && loan.startDate > today) {
    return "This loan has not started yet. The borrower can cancel it instead.";
  }
  return null;
}
