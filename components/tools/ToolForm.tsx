"use client";

import { type FormEvent, useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, INPUT_CLASSES, TEXTAREA_CLASSES } from "@/components/ui/FormField";
import { ErrorNotice } from "@/components/ui/StatusMessages";
import {
  TOOL_CATEGORIES,
  TOOL_CATEGORY_LABELS,
  TOOL_CONDITION_LABELS,
  TOOL_CONDITIONS,
  TOOL_DESCRIPTION_MAX_LENGTH,
  TOOL_NAME_MAX_LENGTH,
} from "@/convex/model/tools/catalog";
import type { ToolDetails } from "@/convex/model/tools/types";
import { isToolCategory, isToolCondition } from "@/lib/tools/catalogGuards";
import type { ToolPhotoChange, ToolSubmission } from "@/lib/tools/types";
import { PhotoPicker } from "./PhotoPicker";

interface ToolFormProps {
  initial?: ToolDetails;
  initialPhotoUrl?: string | null;
  submitLabel: string;
  isPending: boolean;
  error: string | null;
  onSubmit: (submission: ToolSubmission) => void;
  onCancel: () => void;
}

const EMPTY_TOOL: ToolDetails = { name: "", category: "power_tools", condition: "good", description: "" };

export function ToolForm({
  initial = EMPTY_TOOL,
  initialPhotoUrl = null,
  submitLabel,
  isPending,
  error,
  onSubmit,
  onCancel,
}: ToolFormProps) {
  const fieldId = useId();
  const [details, setDetails] = useState<ToolDetails>(initial);
  const [photo, setPhoto] = useState<ToolPhotoChange>({ kind: "keep" });
  const update = (changes: Partial<ToolDetails>) => setDetails((current) => ({ ...current, ...changes }));

  function selectCategory(value: string) {
    if (isToolCategory(value)) update({ category: value });
  }

  function selectCondition(value: string) {
    if (isToolCondition(value)) update({ condition: value });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ details, photo });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <PhotoPicker currentUrl={initialPhotoUrl} category={details.category} change={photo} onChange={setPhoto} />
      <FormField label="Name" htmlFor={`${fieldId}-name`}>
        <input
          id={`${fieldId}-name`}
          required
          maxLength={TOOL_NAME_MAX_LENGTH}
          value={details.name}
          onChange={(event) => update({ name: event.target.value })}
          placeholder="Cordless drill"
          className={INPUT_CLASSES}
        />
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Category" htmlFor={`${fieldId}-category`}>
          <select
            id={`${fieldId}-category`}
            value={details.category}
            className={INPUT_CLASSES}
            onChange={(event) => selectCategory(event.target.value)}
          >
            {TOOL_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {TOOL_CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Condition" htmlFor={`${fieldId}-condition`}>
          <select
            id={`${fieldId}-condition`}
            value={details.condition}
            className={INPUT_CLASSES}
            onChange={(event) => selectCondition(event.target.value)}
          >
            {TOOL_CONDITIONS.map((condition) => (
              <option key={condition} value={condition}>
                {TOOL_CONDITION_LABELS[condition]}
              </option>
            ))}
          </select>
        </FormField>
      </div>
      <FormField
        label="Short description"
        htmlFor={`${fieldId}-description`}
        hint={`Up to ${TOOL_DESCRIPTION_MAX_LENGTH} characters. No addresses or phone numbers: arrange pickup after approval.`}
      >
        <textarea
          id={`${fieldId}-description`}
          rows={3}
          maxLength={TOOL_DESCRIPTION_MAX_LENGTH}
          value={details.description}
          onChange={(event) => update({ description: event.target.value })}
          className={TEXTAREA_CLASSES}
        />
      </FormField>
      {error && <ErrorNotice message={error} />}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" isPending={isPending}>
          {isPending ? "Saving…" : submitLabel}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
