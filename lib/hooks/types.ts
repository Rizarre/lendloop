import type { Id } from "@/convex/_generated/dataModel";

export interface PendingAction<Args> {
  /** Resolves to true when the action succeeded; on failure `error` holds the message to show. */
  run: (args: Args) => Promise<boolean>;
  isPending: boolean;
  error: string | null;
  /** Drops a message that a later action has made stale. */
  clearError: () => void;
}

/** What Convex answers when a file reaches an upload address. */
export interface PhotoUploadResponse {
  storageId: Id<"_storage">;
}
