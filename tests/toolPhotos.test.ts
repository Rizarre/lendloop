import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, internal } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
import { TOOL_PHOTO_MAX_BYTES, UNCLAIMED_PHOTO_MAX_AGE_MS } from "../convex/model/tools/catalog";
import {
  createTestBackend,
  DRILL,
  FIXED_NOW,
  listTool,
  requestLoan,
  signIn,
  signInAsAdmin,
  type SignedInClient,
  type TestBackend,
} from "./helpers/backend";
import { restoreEnvironment, useFakeEnvironment } from "./helpers/fakeEnvironment";

let backend: TestBackend;
let rosa: SignedInClient;
let ben: SignedInClient;

beforeEach(async () => {
  useFakeEnvironment();
  backend = createTestBackend();
  [rosa, ben] = [await signIn(backend, "Rosa"), await signIn(backend, "Ben")];
});

afterEach(restoreEnvironment);

/** Stands in for the browser's upload: a file in storage that no listing has claimed yet. */
async function uploadFile(contentType = "image/jpeg", byteLength = 1024): Promise<Id<"_storage">> {
  return await backend.run(
    async (ctx) => await ctx.storage.store(new Blob([new Uint8Array(byteLength)], { type: contentType })),
  );
}

async function fileExists(photoId: Id<"_storage">): Promise<boolean> {
  return await backend.run(async (ctx) => (await ctx.db.system.get(photoId)) !== null);
}

async function browseAs(viewer: SignedInClient) {
  return await viewer.query(api.tools.browse, {});
}

describe("adding a photo", () => {
  it("shows a new listing's photo to signed-in neighbors", async () => {
    await rosa.mutation(api.tools.create, { ...DRILL, photoId: await uploadFile() });
    expect((await browseAs(ben))[0].photoUrl).toEqual(expect.any(String));
  });

  it("lists a tool without a photo", async () => {
    await listTool(rosa);
    expect((await browseAs(ben))[0].photoUrl).toBeNull();
  });

  it("never puts the photo on the public page", async () => {
    await rosa.mutation(api.tools.create, { ...DRILL, photoId: await uploadFile() });
    expect(await backend.query(api.tools.listPublic, {})).toEqual([{ name: DRILL.name, category: DRILL.category }]);
  });

  it("needs a sign-in to get an upload address", async () => {
    await expect(backend.mutation(api.tools.generatePhotoUploadUrl, {})).rejects.toThrow(/Sign in/);
    expect(await rosa.mutation(api.tools.generatePhotoUploadUrl, {})).toEqual(expect.any(String));
  });
});

describe("what counts as a photo", () => {
  it.each(["image/png", "image/svg+xml", "text/html"])("refuses a %s file", async (contentType) => {
    const photoId = await uploadFile(contentType);
    await expect(rosa.mutation(api.tools.create, { ...DRILL, photoId })).rejects.toThrow(/must be JPEG/);
  });

  it("refuses a file over the size limit", async () => {
    const photoId = await uploadFile("image/jpeg", TOOL_PHOTO_MAX_BYTES + 1);
    await expect(rosa.mutation(api.tools.create, { ...DRILL, photoId })).rejects.toThrow(/at most 2 MB/);
  });

  it("refuses a file that was already deleted", async () => {
    const photoId = await uploadFile();
    await backend.run(async (ctx) => await ctx.storage.delete(photoId));
    await expect(rosa.mutation(api.tools.create, { ...DRILL, photoId })).rejects.toThrow(/not found/);
  });

  it("refuses a photo that another listing already shows", async () => {
    const photoId = await uploadFile();
    await rosa.mutation(api.tools.create, { ...DRILL, photoId });
    await expect(ben.mutation(api.tools.create, { ...DRILL, photoId })).rejects.toThrow(/another listing/);
  });
});

describe("changing a listing's photo", () => {
  it("replaces the photo and deletes the old file", async () => {
    const [firstPhoto, secondPhoto] = [await uploadFile(), await uploadFile()];
    const toolId = await rosa.mutation(api.tools.create, { ...DRILL, photoId: firstPhoto });
    await rosa.mutation(api.tools.setPhoto, { toolId, photoId: secondPhoto });
    expect([await fileExists(firstPhoto), await fileExists(secondPhoto)]).toEqual([false, true]);
  });

  it("keeps the file when the same photo is set again", async () => {
    const photoId = await uploadFile();
    const toolId = await rosa.mutation(api.tools.create, { ...DRILL, photoId });
    await rosa.mutation(api.tools.setPhoto, { toolId, photoId });
    expect(await fileExists(photoId)).toBe(true);
  });

  it("removes the photo and deletes its file", async () => {
    const photoId = await uploadFile();
    const toolId = await rosa.mutation(api.tools.create, { ...DRILL, photoId });
    await rosa.mutation(api.tools.removePhoto, { toolId });
    expect((await browseAs(ben))[0].photoUrl).toBeNull();
    expect(await fileExists(photoId)).toBe(false);
  });

  it("is refused for anyone but the owner", async () => {
    const toolId = await rosa.mutation(api.tools.create, { ...DRILL, photoId: await uploadFile() });
    const photoId = await uploadFile();
    await expect(ben.mutation(api.tools.setPhoto, { toolId, photoId })).rejects.toThrow(/your own listings/);
    await expect(ben.mutation(api.tools.removePhoto, { toolId })).rejects.toThrow(/your own listings/);
    expect((await browseAs(ben))[0].photoUrl).toEqual(expect.any(String));
  });
});

describe("removing a listing", () => {
  it("deletes the photo when the owner deletes the listing", async () => {
    const photoId = await uploadFile();
    const toolId = await rosa.mutation(api.tools.create, { ...DRILL, photoId });
    await rosa.mutation(api.tools.remove, { toolId });
    expect(await fileExists(photoId)).toBe(false);
  });

  it("deletes the photo when an admin removes the listing", async () => {
    const admin = await signInAsAdmin(backend, "Ana");
    const photoId = await uploadFile();
    const toolId = await rosa.mutation(api.tools.create, { ...DRILL, photoId });
    await admin.mutation(api.admin.removeListing, { toolId });
    expect(await fileExists(photoId)).toBe(false);
  });

  it("leaves loan history readable, without a photo", async () => {
    const toolId = await rosa.mutation(api.tools.create, { ...DRILL, photoId: await uploadFile() });
    await requestLoan(ben, toolId, "2026-12-03", "2026-12-05");
    expect((await ben.query(api.loans.listMyRequests, {}))[0].toolPhotoUrl).toEqual(expect.any(String));
    await rosa.mutation(api.tools.remove, { toolId });
    expect((await ben.query(api.loans.listMyRequests, {}))[0]).toMatchObject({
      toolName: DRILL.name,
      toolPhotoUrl: null,
    });
  });
});

describe("the daily sweep of unclaimed uploads", () => {
  async function sweepAfter(elapsedMs: number): Promise<number> {
    vi.setSystemTime(FIXED_NOW.getTime() + elapsedMs);
    return await backend.mutation(internal.tools.removeUnclaimedPhotos, {});
  }

  it("deletes an upload nobody attached within a day", async () => {
    const abandoned = await uploadFile();
    expect(await sweepAfter(UNCLAIMED_PHOTO_MAX_AGE_MS + 1)).toBe(1);
    expect(await fileExists(abandoned)).toBe(false);
  });

  it("keeps a photo that is on a listing, however old", async () => {
    const photoId = await uploadFile();
    await rosa.mutation(api.tools.create, { ...DRILL, photoId });
    expect(await sweepAfter(UNCLAIMED_PHOTO_MAX_AGE_MS * 30)).toBe(0);
    expect(await fileExists(photoId)).toBe(true);
  });

  it("gives a fresh upload time to be attached", async () => {
    const fresh = await uploadFile();
    expect(await sweepAfter(UNCLAIMED_PHOTO_MAX_AGE_MS / 2)).toBe(0);
    expect(await fileExists(fresh)).toBe(true);
  });
});
