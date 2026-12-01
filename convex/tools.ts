import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { todayUtc } from "./lib/dates/isoDates";
import { requireToolOwner, requireUser } from "./model/auth/authorization";
import { normalizeToolDetails } from "./model/tools/toolDetails";
import { listAvailablePublicTools, listListedTools } from "./model/tools/toolQueries";
import { removeTool } from "./model/tools/toolRemoval";
import { toBrowseToolView, toMyToolView } from "./model/tools/toolViews";
import { toolCategoryValidator, toolDetailsValidator } from "./model/tools/validators";
import { createUserLookup } from "./model/users/userLookup";

/** Public, no sign-in: only the name and category of tools that are free today. */
export const listPublic = query({
  args: {},
  handler: async (ctx) => await listAvailablePublicTools(ctx, todayUtc(Date.now())),
});

export const browse = query({
  args: { category: v.optional(toolCategoryValidator) },
  handler: async (ctx, { category }) => {
    const viewer = await requireUser(ctx);
    const tools = await listListedTools(ctx, category);
    const lookupUser = createUserLookup(ctx);
    const today = todayUtc(Date.now());
    return await Promise.all(tools.map((tool) => toBrowseToolView(ctx, tool, viewer._id, lookupUser, today)));
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const owner = await requireUser(ctx);
    const tools = await ctx.db
      .query("tools")
      .withIndex("by_owner", (q) => q.eq("ownerId", owner._id))
      .collect();
    const today = todayUtc(Date.now());
    return await Promise.all(tools.map((tool) => toMyToolView(ctx, tool, today)));
  },
});

export const create = mutation({
  args: toolDetailsValidator,
  handler: async (ctx, details) => {
    const owner = await requireUser(ctx);
    return await ctx.db.insert("tools", { ...normalizeToolDetails(details), ownerId: owner._id, isListed: true });
  },
});

export const update = mutation({
  args: { toolId: v.id("tools"), isListed: v.boolean(), ...toolDetailsValidator },
  handler: async (ctx, { toolId, isListed, ...details }) => {
    const user = await requireUser(ctx);
    await requireToolOwner(ctx, user, toolId);
    await ctx.db.patch(toolId, { ...normalizeToolDetails(details), isListed });
  },
});

export const remove = mutation({
  args: { toolId: v.id("tools") },
  handler: async (ctx, { toolId }) => {
    const user = await requireUser(ctx);
    const tool = await requireToolOwner(ctx, user, toolId);
    await removeTool(ctx, tool, Date.now());
  },
});
