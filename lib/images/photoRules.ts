// What the browser accepts from the file picker and what it sends on. The server
// keeps its own, stricter rule (JPEG only, 2 MB): see convex/model/tools/catalog.ts.

export const PHOTO_INPUT_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const PHOTO_INPUT_MAX_BYTES = 10 * 1024 * 1024;
export const PHOTO_INPUT_HINT = "JPEG, PNG or WebP, up to 10 MB.";

export const PHOTO_OUTPUT_TYPE = "image/jpeg";
export const PHOTO_OUTPUT_QUALITY = 0.85;
/** Enough for the dialog's large photo on a dense screen, and far below the server's size cap. */
export const PHOTO_OUTPUT_MAX_EDGE = 1600;
