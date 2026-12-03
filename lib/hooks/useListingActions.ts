"use client";

import { useMutation } from "convex/react";
import { useCallback } from "react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { UserFacingError } from "@/lib/errors";
import { prepareToolPhoto } from "@/lib/images/prepareToolPhoto";
import type { SaveListingRequest, ToolSubmission } from "@/lib/tools/types";
import type { PendingAction, PhotoUploadResponse } from "./types";
import { usePendingAction } from "./usePendingAction";

/** Lists a new tool. A chosen photo is uploaded first, so the listing appears complete or not at all. */
export function useCreateListing(): PendingAction<ToolSubmission> {
  const createTool = useMutation(api.tools.create);
  const uploadPhoto = useUploadToolPhoto();
  const createListing = useCallback(
    async ({ details, photo }: ToolSubmission) => {
      const photoId = photo.kind === "replace" ? await uploadPhoto(photo.file) : undefined;
      await createTool({ ...details, photoId });
    },
    [createTool, uploadPhoto],
  );
  return usePendingAction(createListing);
}

/** Saves an owner's edits. A new photo is uploaded first, so a failed upload leaves the listing as it was. */
export function useSaveListing(): PendingAction<SaveListingRequest> {
  const updateTool = useMutation(api.tools.update);
  const setPhoto = useMutation(api.tools.setPhoto);
  const removePhoto = useMutation(api.tools.removePhoto);
  const uploadPhoto = useUploadToolPhoto();
  const saveListing = useCallback(
    async ({ toolId, isListed, details, photo }: SaveListingRequest) => {
      const newPhotoId = photo.kind === "replace" ? await uploadPhoto(photo.file) : null;
      await updateTool({ toolId, isListed, ...details });
      if (newPhotoId) await setPhoto({ toolId, photoId: newPhotoId });
      if (photo.kind === "remove") await removePhoto({ toolId });
    },
    [updateTool, setPhoto, removePhoto, uploadPhoto],
  );
  return usePendingAction(saveListing);
}

/** Re-encodes the photo in the browser, sends it to a one-time upload address and returns the stored file's id. */
function useUploadToolPhoto(): (file: File) => Promise<Id<"_storage">> {
  const generateUploadUrl = useMutation(api.tools.generatePhotoUploadUrl);
  return useCallback(
    async (file: File) => {
      const photo = await prepareToolPhoto(file);
      const response = await fetch(await generateUploadUrl({}), {
        method: "POST",
        headers: { "Content-Type": photo.type },
        body: photo,
      });
      if (!response.ok)
        throw new UserFacingError("The photo could not be uploaded. Check your connection and try again.");
      const { storageId }: PhotoUploadResponse = await response.json();
      return storageId;
    },
    [generateUploadUrl],
  );
}
