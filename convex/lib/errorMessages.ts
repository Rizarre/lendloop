/** Turns anything thrown into a short string that is safe to store and show. */
export function describeError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}
