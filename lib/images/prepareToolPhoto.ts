import { UserFacingError } from "@/lib/errors";
import { fitWithin } from "./photoGeometry";
import {
  PHOTO_INPUT_HINT,
  PHOTO_INPUT_MAX_BYTES,
  PHOTO_INPUT_TYPES,
  PHOTO_OUTPUT_MAX_EDGE,
  PHOTO_OUTPUT_QUALITY,
  PHOTO_OUTPUT_TYPE,
} from "./photoRules";

/** Refuses what the picker should not have offered, before any decoding work. */
export function assertPhotoAccepted(file: File): void {
  const isAcceptedType = (PHOTO_INPUT_TYPES as readonly string[]).includes(file.type);
  if (!isAcceptedType || file.size > PHOTO_INPUT_MAX_BYTES) {
    throw new UserFacingError(`That file can't be used. Photos must be ${PHOTO_INPUT_HINT}`);
  }
}

/**
 * Redraws the photo onto a canvas and exports a fresh JPEG. Only pixels survive
 * that: the camera's metadata, including where the photo was taken, is left
 * behind in the original file and never reaches the server.
 */
export async function prepareToolPhoto(file: File): Promise<Blob> {
  assertPhotoAccepted(file);
  const bitmap = await decodePhoto(file);
  try {
    return await drawAsJpeg(bitmap);
  } finally {
    bitmap.close();
  }
}

async function decodePhoto(file: File): Promise<ImageBitmap> {
  try {
    // "from-image" turns a sideways phone photo upright, since the orientation tag is about to be dropped.
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new UserFacingError("That photo could not be read. Try another one.");
  }
}

async function drawAsJpeg(bitmap: ImageBitmap): Promise<Blob> {
  const { width, height } = fitWithin(bitmap, PHOTO_OUTPUT_MAX_EDGE);
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d");
  if (!context) throw new UserFacingError("This browser can't prepare photos. Try a different browser.");
  // JPEG has no transparency; without this a see-through PNG would turn black.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  return await canvas.convertToBlob({ type: PHOTO_OUTPUT_TYPE, quality: PHOTO_OUTPUT_QUALITY });
}
