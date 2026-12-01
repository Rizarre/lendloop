import { describe, expect, it } from "vitest";
import { resolveTransition } from "../convex/model/loans/stateMachine";
import type { LoanStatus, TransitionRequest } from "../convex/model/loans/types";

const TODAY = "2026-12-10";
const upcoming = { startDate: "2026-12-12", endDate: "2026-12-14" };
const inProgress = { startDate: "2026-12-08", endDate: "2026-12-12" };

function request(overrides: Partial<TransitionRequest> & { status?: LoanStatus }): TransitionRequest {
  const { status = "requested", loan, ...rest } = overrides;
  return { action: "approve", actorParty: "lender", today: TODAY, loan: loan ?? { ...upcoming, status }, ...rest };
}

describe("loan state machine", () => {
  it.each([
    ["approve", "lender", "requested", "approved"],
    ["decline", "lender", "requested", "declined"],
    ["cancel", "borrower", "requested", "cancelled"],
    ["cancel", "borrower", "approved", "cancelled"],
  ] as const)("%s by the %s moves a %s loan to %s", (action, actorParty, status, expected) => {
    expect(resolveTransition(request({ action, actorParty, status }))).toBe(expected);
  });

  it("lets the lender mark an in-progress loan returned", () => {
    const loan = { ...inProgress, status: "approved" as const };
    expect(resolveTransition(request({ action: "markReturned", loan }))).toBe("returned");
  });

  it.each([
    ["approve", "borrower"],
    ["decline", "borrower"],
    ["cancel", "lender"],
    ["markReturned", "borrower"],
  ] as const)("refuses %s by the %s", (action, actorParty) => {
    expect(() => resolveTransition(request({ action, actorParty }))).toThrow(/Only the/);
  });

  it("never approves twice or reopens a finished loan", () => {
    for (const status of ["approved", "declined", "returned", "cancelled"] as const) {
      expect(() => resolveTransition(request({ action: "approve", status }))).toThrow(/can't approve/);
    }
    expect(() => resolveTransition(request({ action: "markReturned", status: "returned" }))).toThrow();
  });

  it("refuses to approve a request whose dates have passed", () => {
    const loan = { startDate: "2026-12-01", endDate: "2026-12-05", status: "requested" as const };
    expect(() => resolveTransition(request({ loan }))).toThrow(/already passed/);
  });

  it("lets the borrower cancel an approved loan only before it starts", () => {
    const loan = { ...inProgress, status: "approved" as const };
    expect(() => resolveTransition(request({ action: "cancel", actorParty: "borrower", loan }))).toThrow(/has started/);
  });

  it("refuses to mark returned before the loan starts", () => {
    const loan = { ...upcoming, status: "approved" as const };
    expect(() => resolveTransition(request({ action: "markReturned", loan }))).toThrow(/not started/);
  });
});
