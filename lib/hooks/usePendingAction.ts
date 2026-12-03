"use client";

import { useCallback, useState } from "react";
import { userFacingMessage } from "@/lib/errors";
import type { PendingAction } from "./types";

/**
 * Wraps a Convex mutation for a button or form: tracks the in-flight state and
 * turns a thrown error into a message to show. `run` resolves to whether it worked.
 */
export function usePendingAction<Args, Result>(action: (args: Args) => Promise<Result>): PendingAction<Args> {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = useCallback(
    async (args: Args) => {
      setIsPending(true);
      setError(null);
      try {
        await action(args);
        return true;
      } catch (caught) {
        setError(userFacingMessage(caught));
        return false;
      } finally {
        setIsPending(false);
      }
    },
    [action],
  );
  const clearError = useCallback(() => setError(null), []);
  return { run, isPending, error, clearError };
}
