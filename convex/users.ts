import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { requireIdentity } from "./model/auth/authorization";
import { findUserByToken, toCurrentUserView, upsertUserFromIdentity } from "./model/users/users";
import { userRoleValidator } from "./model/users/validators";

/** Called by the app right after sign-in; creates or refreshes the caller's own row. */
export const store = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx);
    await upsertUserFromIdentity(ctx, identity);
  },
});

/** The caller's own profile, or null when signed out or not stored yet. */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const user = await findUserByToken(ctx, identity.tokenIdentifier);
    return user ? toCurrentUserView(user) : null;
  },
});

/**
 * Admin bootstrap. Internal, so no client can call it: it runs only from the
 * CLI or the Convex dashboard by someone with deployment access, e.g.
 * `npx convex run users:setRole '{"email":"you@example.com","role":"admin"}'`.
 */
export const setRole = internalMutation({
  args: { email: v.string(), role: userRoleValidator },
  handler: async (ctx, { email, role }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (!user) {
      throw new Error(
        `No user with email ${email} has signed in yet. If they have, the Clerk session token is missing ` +
          `its "email" claim: see "2. Clerk" in the README.`,
      );
    }
    await ctx.db.patch(user._id, { role });
    return `${user.name} is now ${role}.`;
  },
});
