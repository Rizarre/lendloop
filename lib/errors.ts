import { ConvexError, type Value } from "convex/values";
import type { LendLoopErrorData } from "@/convex/lib/errors/types";

const GENERIC_MESSAGE = "Something went wrong. Please try again.";

/**
 * Expected failures (a LendLoopError on the server) carry a message written for
 * the user; anything else is a bug or an outage, and its text stays out of the UI.
 */
export function userFacingMessage(error: unknown): string {
  if (error instanceof ConvexError && isLendLoopErrorData(error.data)) return error.data.message;
  return GENERIC_MESSAGE;
}

function isLendLoopErrorData(data: Value): data is LendLoopErrorData {
  return typeof data === "object" && data !== null && "code" in data && "message" in data;
}
