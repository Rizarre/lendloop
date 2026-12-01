import type { UserIdentity } from "convex/server";
import { FALLBACK_DISPLAY_NAME, MAX_DISPLAY_NAME_LENGTH } from "./constants";
import type { ProfileFromIdentity } from "./types";

/** Keeps only what LendLoop needs from the Clerk token: a stable key, a name to show and an email to notify. */
export function profileFromIdentity(identity: UserIdentity): ProfileFromIdentity {
  return {
    tokenIdentifier: identity.tokenIdentifier,
    name: chooseDisplayName(identity),
    email: identity.email,
  };
}

function chooseDisplayName(identity: UserIdentity): string {
  const candidate = identity.name ?? identity.givenName ?? identity.nickname ?? emailLocalPart(identity.email);
  const trimmed = candidate?.trim().slice(0, MAX_DISPLAY_NAME_LENGTH);
  return trimmed || FALLBACK_DISPLAY_NAME;
}

function emailLocalPart(email: string | undefined): string | undefined {
  return email?.split("@")[0];
}
