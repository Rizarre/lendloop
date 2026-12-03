import type { Doc, Id } from "../../_generated/dataModel";
import type { IsoDate } from "../../lib/dates/types";
import type { AutomationActivityView } from "../automation/types";
import type { DECLINE_REASONS, LOAN_ACTIONS, LOAN_PARTIES, LOAN_STATUSES } from "./constants";

export type LoanStatus = (typeof LOAN_STATUSES)[number];
export type LoanAction = (typeof LOAN_ACTIONS)[number];
export type LoanParty = (typeof LOAN_PARTIES)[number];
export type DeclineReason = (typeof DECLINE_REASONS)[number];

/** Who caused a change: one of the two participants, or LendLoop itself (auto-declines). */
export type LoanActor = LoanParty | "system";

export interface LoanTransitionRule {
  from: readonly LoanStatus[];
  to: LoanStatus;
  actor: LoanParty;
}

export interface TransitionRequest {
  action: LoanAction;
  loan: Pick<Doc<"loans">, "status" | "startDate" | "endDate">;
  actorParty: LoanParty;
  today: IsoDate;
}

export interface LoanStatusChange {
  status: LoanStatus;
  actor: LoanActor;
  at: number;
  declineReason?: DeclineReason;
}

export interface LoanParticipation {
  loan: Doc<"loans">;
  party: LoanParty;
}

/** A loan as a participant or an admin sees it: names only, never contact details. */
export interface LoanView {
  _id: Id<"loans">;
  toolId: Id<"tools">;
  toolName: string;
  /** Null once the listing is gone, or when it never had a photo. */
  toolPhotoUrl: string | null;
  status: LoanStatus;
  startDate: IsoDate;
  endDate: IsoDate;
  requestedAt: number;
  lenderName: string;
  borrowerName: string;
  isOverdue: boolean;
  declineReason: DeclineReason | null;
  activity: AutomationActivityView[];
}
