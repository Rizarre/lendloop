#!/usr/bin/env node
// Gives the five demo tools their photos, through the same upload path the app uses:
// ask Convex for upload addresses, send each file, then let Convex check and attach them.
// Run it from the repository root after `npx convex run seed:demoData` (or use `npm run seed`).
// Photo sources and licences are listed in seed/photos/CREDITS.md.

import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";

const PHOTO_FOLDER = new URL("../seed/photos/", import.meta.url);
const PHOTO_CONTENT_TYPE = "image/jpeg";

function runConvex(functionName, args = {}) {
  const result = spawnSync("npx", ["convex", "run", functionName, JSON.stringify(args)], { encoding: "utf8" });
  if (result.status !== 0) {
    console.error(result.stderr.trim() || `convex run ${functionName} failed.`);
    process.exit(result.status ?? 1);
  }
  return JSON.parse(result.stdout);
}

async function uploadPhoto(toolKey, uploadUrl) {
  const photo = await readFile(new URL(`${toolKey}.jpg`, PHOTO_FOLDER));
  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: { "Content-Type": PHOTO_CONTENT_TYPE },
    body: photo,
  });
  if (!response.ok) throw new Error(`Uploading ${toolKey}.jpg failed with status ${response.status}.`);
  const { storageId } = await response.json();
  return [toolKey, storageId];
}

const uploadUrls = runConvex("seed:demoPhotoUploadUrls");
const uploads = await Promise.all(Object.entries(uploadUrls).map(([toolKey, url]) => uploadPhoto(toolKey, url)));
console.log(runConvex("seed:attachDemoPhotos", { photos: Object.fromEntries(uploads) }));
