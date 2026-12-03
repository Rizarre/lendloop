"use client";

import { CameraIcon } from "@phosphor-icons/react/ssr";
import { type ChangeEvent, useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { ToolCategory } from "@/convex/model/tools/types";
import { userFacingMessage } from "@/lib/errors";
import { PHOTO_INPUT_HINT, PHOTO_INPUT_TYPES } from "@/lib/images/photoRules";
import { assertPhotoAccepted } from "@/lib/images/prepareToolPhoto";
import type { ToolPhotoChange } from "@/lib/tools/types";
import { ToolPhoto } from "./ToolPhoto";

interface PhotoPickerProps {
  /** The photo the listing has now, if any. */
  currentUrl: string | null;
  category: ToolCategory;
  change: ToolPhotoChange;
  onChange: (change: ToolPhotoChange) => void;
}

/** Choose, replace or remove a listing's one photo. Nothing is uploaded until the form is saved. */
export function PhotoPicker({ currentUrl, category, change, onChange }: PhotoPickerProps) {
  const inputId = useId();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const shownUrl = change.kind === "replace" ? previewUrl : change.kind === "remove" ? null : currentUrl;

  // The preview address holds the file in memory until it is released.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Lets the same file be picked again after it was removed.
    event.target.value = "";
    if (!file) return;
    try {
      assertPhotoAccepted(file);
    } catch (caught) {
      setError(userFacingMessage(caught));
      return;
    }
    setError(null);
    setPreviewUrl(URL.createObjectURL(file));
    onChange({ kind: "replace", file });
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-ink">Photo (optional)</span>
      <div className="flex items-center gap-4">
        <ToolPhoto
          photoUrl={shownUrl}
          alt="The photo for this listing"
          category={category}
          className="aspect-4/3 w-32 shrink-0 rounded-2xl sm:w-40"
        />
        <div className="flex flex-col items-start gap-2">
          <div className="flex flex-wrap gap-2">
            <label
              htmlFor={inputId}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink-subtle hover:bg-canvas has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest-600"
            >
              <CameraIcon aria-hidden weight="bold" className="size-4" />
              {shownUrl ? "Replace photo" : "Add a photo"}
              <input
                id={inputId}
                type="file"
                accept={PHOTO_INPUT_TYPES.join(",")}
                onChange={choosePhoto}
                className="sr-only"
              />
            </label>
            {shownUrl && (
              <Button variant="ghost" onClick={() => onChange({ kind: "remove" })}>
                Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-ink-subtle">
            {PHOTO_INPUT_HINT} Only signed-in neighbors see it, and the location saved in the file is removed before
            upload.
          </p>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
