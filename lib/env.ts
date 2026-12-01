/** Fails at start-up with the fix in the message, instead of a vague network error later. */
export function requireConvexUrl(): string {
  // Next.js only inlines public variables when they are read by their literal name.
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_CONVEX_URL is not set. Run `npx convex dev` (it writes .env.local) or see .env.example.",
    );
  }
  return url;
}
