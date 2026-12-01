import type { UserIdentity } from "convex/server";
import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { DEFAULT_ROLE } from "./constants";
import { profileFromIdentity } from "./identity";
import type { AdminUserView, CurrentUserView } from "./types";

export async function findUserByToken(ctx: QueryCtx, tokenIdentifier: string): Promise<Doc<"users"> | null> {
  return await ctx.db
    .query("users")
    .withIndex("by_token", (q) => q.eq("tokenIdentifier", tokenIdentifier))
    .unique();
}

/**
 * Creates the user on first sign-in and refreshes name and email on later ones.
 * Role and trusted status are never taken from the token: they only change
 * through admin-only functions.
 */
export async function upsertUserFromIdentity(ctx: MutationCtx, identity: UserIdentity): Promise<Id<"users">> {
  const profile = profileFromIdentity(identity);
  const existing = await findUserByToken(ctx, profile.tokenIdentifier);
  if (!existing) {
    return await ctx.db.insert("users", { ...profile, role: DEFAULT_ROLE, trustedLender: false });
  }
  if (existing.name !== profile.name || existing.email !== profile.email) {
    await ctx.db.patch(existing._id, { name: profile.name, email: profile.email });
  }
  return existing._id;
}

export function toCurrentUserView(user: Doc<"users">): CurrentUserView {
  return { name: user.name, role: user.role, trustedLender: user.trustedLender };
}

export async function toAdminUserView(ctx: QueryCtx, user: Doc<"users">): Promise<AdminUserView> {
  const listings = await ctx.db
    .query("tools")
    .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
    .collect();
  const { _id, name, role, trustedLender } = user;
  return { _id, name, role, trustedLender, listingCount: listings.length };
}
