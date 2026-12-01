import type { Doc, Id } from "../../_generated/dataModel";
import type { QueryCtx } from "../../_generated/server";
import { NotFoundError } from "../../lib/errors/errors";

export type UserLookup = (userId: Id<"users">) => Promise<Doc<"users">>;

/**
 * Loads each user at most once per request. List views show the same few
 * neighbors many times, so this keeps the reads proportional to people, not rows.
 */
export function createUserLookup(ctx: QueryCtx): UserLookup {
  const cache = new Map<Id<"users">, Promise<Doc<"users">>>();
  return (userId) => {
    const cached = cache.get(userId);
    if (cached) return cached;
    const loaded = loadUser(ctx, userId);
    cache.set(userId, loaded);
    return loaded;
  };
}

async function loadUser(ctx: QueryCtx, userId: Id<"users">): Promise<Doc<"users">> {
  const user = await ctx.db.get(userId);
  if (!user) throw new NotFoundError("User");
  return user;
}
