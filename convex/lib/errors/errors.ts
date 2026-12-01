import { ConvexError } from "convex/values";
import type { ErrorCode, LendLoopErrorData } from "./types";

/**
 * Base class for expected, user-facing failures. Extending ConvexError means the
 * code and message reach the client intact; anything else surfaces as a generic
 * server error, which is what we want for bugs.
 */
export class LendLoopError extends ConvexError<LendLoopErrorData> {
  constructor(code: ErrorCode, message: string) {
    super({ code, message });
  }
}

export class NotSignedInError extends LendLoopError {
  constructor() {
    super("NOT_SIGNED_IN", "Sign in to continue.");
  }
}

export class AccountNotReadyError extends LendLoopError {
  constructor() {
    super("ACCOUNT_NOT_READY", "Your account is still being set up. Try again in a moment.");
  }
}

export class ForbiddenError extends LendLoopError {
  constructor(message = "You are not allowed to do that.") {
    super("FORBIDDEN", message);
  }
}

export class NotFoundError extends LendLoopError {
  constructor(resource: string) {
    super("NOT_FOUND", `${resource} was not found.`);
  }
}

export class InvalidInputError extends LendLoopError {
  constructor(message: string) {
    super("INVALID_INPUT", message);
  }
}

export class InvalidTransitionError extends LendLoopError {
  constructor(message: string) {
    super("INVALID_TRANSITION", message);
  }
}

export class DatesUnavailableError extends LendLoopError {
  constructor(message = "Those dates overlap an approved loan for this tool.") {
    super("DATES_UNAVAILABLE", message);
  }
}

export class ToolOnLoanError extends LendLoopError {
  constructor() {
    super(
      "TOOL_ON_LOAN",
      "This tool has an approved loan. It can be removed once that loan is returned or cancelled; unlist it now to stop new requests.",
    );
  }
}

/**
 * A deployment setting is missing or unsafe. Not a LendLoopError: it is never
 * shown to a neighbor, only recorded on the automation event and in the logs.
 */
export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}
