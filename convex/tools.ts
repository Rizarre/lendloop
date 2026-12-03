import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { todayUtc } from "./lib/dates/isoDates";
import { requireToolOwner, requireUser } from "./model/auth/authorization";
import { normalizeToolDetails } from "./model/tools/toolDetails";
import { listAvailablePublicTools, listListedTools } from "./model/tools/toolQueries";
import { assertPhotoUsable, clearToolPhoto, setToolPhoto, sweepUnclaimedPhotos } from "./model/tools/toolPhotos";
import { removeTool } from "./model/tools/toolRemoval";
import { toBrowseToolView, toMyToolView } from "./model/tools/toolViews";
import { toolDetailsValidator } from "./model/tools/validators";
import { createUserLookup } from "./model/users/userLookup";

/** Public, no sign-in: only the name and category of tools that are free today. */
export const listPublic = query({
  args: {},
  handler: async (ctx) => await listAvailablePublicTools(ctx, todayUtc(Date.now())),
});

/** Every listed tool in one live list; the browser searches, filters and sorts it. */
export const browse = query({
  args: {},
  handler: async (ctx) => {
    const viewer = await requireUser(ctx);
    const tools = await listListedTools(ctx);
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
  args: { ...toolDetailsValidator, photoId: v.optional(v.id("_storage")) },
  handler: async (ctx, { photoId, ...details }) => {
    const owner = await requireUser(ctx);
    const listing = { ...normalizeToolDetails(details), ownerId: owner._id, isListed: true };
    if (photoId) await assertPhotoUsable(ctx, photoId, null);
    return await ctx.db.insert("tools", { ...listing, photoId });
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

/** A one-time address the browser sends the photo to. Nothing is shown until `setPhoto` or `create` accepts the file. */
export const generatePhotoUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireUser(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const setPhoto = mutation({
  args: { toolId: v.id("tools"), photoId: v.id("_storage") },
  handler: async (ctx, { toolId, photoId }) => {
    const user = await requireUser(ctx);
    const tool = await requireToolOwner(ctx, user, toolId);
    await setToolPhoto(ctx, tool, photoId);
  },
});

export const removePhoto = mutation({
  args: { toolId: v.id("tools") },
  handler: async (ctx, { toolId }) => {
    const user = await requireUser(ctx);
    const tool = await requireToolOwner(ctx, user, toolId);
    await clearToolPhoto(ctx, tool);
  },
});

/** Run daily by `crons.ts`. Internal, so no client can trigger a sweep. */
export const removeUnclaimedPhotos = internalMutation({
  args: {},
  handler: async (ctx) => await sweepUnclaimedPhotos(ctx, Date.now()),
});
