import { literalUnion } from "../../lib/validators";
import { DECLINE_REASONS, LOAN_STATUSES } from "./constants";

export const loanStatusValidator = literalUnion(LOAN_STATUSES);
export const declineReasonValidator = literalUnion(DECLINE_REASONS);
