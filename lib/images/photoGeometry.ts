import type { ImageSize } from "./types";

/** Shrinks a size so its longer edge is at most `maxEdge`, keeping the shape. Never enlarges. */
export function fitWithin(size: ImageSize, maxEdge: number): ImageSize {
  const scale = Math.min(1, maxEdge / Math.max(size.width, size.height));
  return { width: Math.round(size.width * scale), height: Math.round(size.height * scale) };
}
