"use client";

import { useAuth } from "@clerk/nextjs";
import { useConvexAuth, useMutation } from "convex/react";
import { type ReactNode, useEffect, useState } from "react";
import { ErrorNotice, LoadingState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import { userFacingMessage } from "@/lib/errors";

const CONVEX_REJECTED_SESSION =
  "You are signed in, but the backend did not accept the session. Check that Clerk's Convex integration is active and CLERK_JWT_ISSUER_DOMAIN is set on the Convex deployment.";

/**
 * Renders member pages only once Convex has accepted the Clerk session and the
 * caller's user row exists, so every query below can rely on `requireUser`.
 */
export function AccountGate({ children }: { children: ReactNode }) {
  const { isSignedIn } = useAuth();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { isStored, error } = useStoreUser(isAuthenticated);
  if (error) return <GateMessage>{<ErrorNotice message={error} />}</GateMessage>;
  if (isSignedIn && !isLoading && !isAuthenticated) {
    return <GateMessage>{<ErrorNotice message={CONVEX_REJECTED_SESSION} />}</GateMessage>;
  }
  // Also true for the moment after signing out, so no member query runs without a session.
  if (!isAuthenticated || !isStored) {
    return <GateMessage>{<LoadingState label="Loading your account…" />}</GateMessage>;
  }
  return children;
}

function GateMessage({ children }: { children: ReactNode }) {
  return <main className="mx-auto grid min-h-dvh max-w-md place-items-center px-4">{children}</main>;
}

function useStoreUser(isAuthenticated: boolean): { isStored: boolean; error: string | null } {
  const storeUser = useMutation(api.users.store);
  const [isStored, setIsStored] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!isAuthenticated) return;
    let isCurrent = true;
    storeUser({})
      .then(() => isCurrent && setIsStored(true))
      .catch((caught) => isCurrent && setError(userFacingMessage(caught)));
    return () => {
      isCurrent = false;
    };
  }, [isAuthenticated, storeUser]);
  return { isStored, error };
}
