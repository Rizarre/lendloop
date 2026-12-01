export type ErrorCode =
  | "NOT_SIGNED_IN"
  | "ACCOUNT_NOT_READY"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "INVALID_INPUT"
  | "INVALID_TRANSITION"
  | "DATES_UNAVAILABLE"
  | "TOOL_ON_LOAN";

/**
 * The shape every LendLoop error carries to the client inside `ConvexError.data`.
 * A type alias, not an interface: ConvexError data must be a plain Convex value,
 * and only type aliases get the implicit index signature that check needs.
 */
export type LendLoopErrorData = {
  code: ErrorCode;
  message: string;
};
