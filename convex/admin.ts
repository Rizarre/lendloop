import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { todayUtc } from "./lib/dates/isoDates";
import { NotFoundError } from "./lib/errors/errors";
import { requireAdmin } from "./model/auth/authorization";
import { toLoanViews } from "./model/loans/loanViews";
import { removeTool } from "./model/tools/toolRemoval";
import { toAdminToolView } from "./model/tools/toolViews";
import { createUserLookup } from "./model/users/userLookup";
import type { AdminUserView } from "./model/users/types";
import { toAdminUserView } from "./model/users/users";

const ADMIN_LIST_LIMIT = 200;

export const listAllLoans = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const loans = await ctx.db.query("loans").order("desc").take(ADMIN_LIST_LIMIT);
    return await toLoanViews(ctx, loans, todayUtc(Date.now()));
  },
});

export const listAllTools = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const tools = await ctx.db.query("tools").order("desc").take(ADMIN_LIST_LIMIT);
    const lookupUser = createUserLookup(ctx);
    return await Promise.all(tools.map((tool) => toAdminToolView(ctx, tool, lookupUser)));
  },
});

export const listUsers = query({
  args: {},
  handler: async (ctx): Promise<AdminUserView[]> => {
    await requireAdmin(ctx);
    const users = await ctx.db.query("users").take(ADMIN_LIST_LIMIT);
    return await Promise.all(users.map((user) => toAdminUserView(ctx, user)));
  },
});

export const setTrustedLender = mutation({
  args: { userId: v.id("users"), trusted: v.boolean() },
  handler: async (ctx, { userId, trusted }) => {
    await requireAdmin(ctx);
    const user = await ctx.db.get(userId);
    if (!user) throw new NotFoundError("User");
    await ctx.db.patch(userId, { trustedLender: trusted });
  },
});

export const removeListing = mutation({
  args: { toolId: v.id("tools") },
  handler: async (ctx, { toolId }) => {
    await requireAdmin(ctx);
    const tool = await ctx.db.get(toolId);
    if (!tool) throw new NotFoundError("Tool");
    await removeTool(ctx, tool, Date.now());
  },
});
