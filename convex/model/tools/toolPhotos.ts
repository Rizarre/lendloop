import type { Doc, Id } from "../../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../../_generated/server";
import { ForbiddenError, InvalidInputError } from "../../lib/errors/errors";
import {
  TOOL_PHOTO_CONTENT_TYPE,
  TOOL_PHOTO_MAX_BYTES,
  UNCLAIMED_PHOTO_MAX_AGE_MS,
  UNCLAIMED_PHOTO_SWEEP_LIMIT,
} from "./catalog";

const BYTES_PER_MEGABYTE = 1024 * 1024;

/**
 * An upload URL takes any bytes from whoever holds it, so a file is trusted
 * only after this check: it exists, it is the JPEG the browser re-encodes to,
 * it fits the size cap, and no other listing already shows it. The last rule
 * stops one neighbor attaching, and later deleting, another neighbor's photo.
 */
export async function assertPhotoUsable(
  ctx: QueryCtx,
  photoId: Id<"_storage">,
  forToolId: Id<"tools"> | null,
): Promise<void> {
  const file = await ctx.db.system.get(photoId);
  if (!file) throw new InvalidInputError("That photo upload was not found. Choose the photo again.");
  if (file.contentType !== TOOL_PHOTO_CONTENT_TYPE) throw new InvalidInputError("Photos must be JPEG images.");
  if (file.size > TOOL_PHOTO_MAX_BYTES) {
    throw new InvalidInputError(`Photos can be at most ${TOOL_PHOTO_MAX_BYTES / BYTES_PER_MEGABYTE} MB.`);
  }
  const claimedBy = await findToolShowing(ctx, photoId);
  if (claimedBy && claimedBy._id !== forToolId) throw new ForbiddenError("That photo belongs to another listing.");
}

export async function setToolPhoto(ctx: MutationCtx, tool: Doc<"tools">, photoId: Id<"_storage">): Promise<void> {
  await assertPhotoUsable(ctx, photoId, tool._id);
  await ctx.db.patch(tool._id, { photoId });
  if (tool.photoId && tool.photoId !== photoId) await ctx.storage.delete(tool.photoId);
}

export async function clearToolPhoto(ctx: MutationCtx, tool: Doc<"tools">): Promise<void> {
  if (!tool.photoId) return;
  await ctx.db.patch(tool._id, { photoId: undefined });
  await ctx.storage.delete(tool.photoId);
}

export async function toolPhotoUrl(ctx: QueryCtx, tool: Pick<Doc<"tools">, "photoId">): Promise<string | null> {
  return tool.photoId ? await ctx.storage.getUrl(tool.photoId) : null;
}

/** For loan history, where the listing may have been removed since. */
export async function photoUrlOfTool(ctx: QueryCtx, toolId: Id<"tools">): Promise<string | null> {
  const tool = await ctx.db.get(toolId);
  return tool ? await toolPhotoUrl(ctx, tool) : null;
}

/**
 * Deletes uploads that no listing claimed: a form that was closed, or a file
 * that failed `assertPhotoUsable`. Tool photos are the only files this app
 * stores, so every file here is either on a listing or waste. Oldest first,
 * and capped, so one run stays well inside a mutation's limits.
 */
export async function sweepUnclaimedPhotos(ctx: MutationCtx, now: number): Promise<number> {
  const cutoff = now - UNCLAIMED_PHOTO_MAX_AGE_MS;
  let removedCount = 0;
  for await (const file of ctx.db.system.query("_storage")) {
    if (file._creationTime > cutoff || removedCount >= UNCLAIMED_PHOTO_SWEEP_LIMIT) break;
    if (await findToolShowing(ctx, file._id)) continue;
    await ctx.storage.delete(file._id);
    removedCount += 1;
  }
  return removedCount;
}

async function findToolShowing(ctx: QueryCtx, photoId: Id<"_storage">): Promise<Doc<"tools"> | null> {
  return await ctx.db
    .query("tools")
    .withIndex("by_photo", (q) => q.eq("photoId", photoId))
    .first();
}
