import { InvalidInputError } from "../../lib/errors/errors";
import { TOOL_DESCRIPTION_MAX_LENGTH, TOOL_NAME_MAX_LENGTH, TOOL_NAME_MIN_LENGTH } from "./catalog";
import type { ToolDetails } from "./types";

/** Trims the owner's input and rejects what the schema validator cannot express (lengths). */
export function normalizeToolDetails(details: ToolDetails): ToolDetails {
  const name = details.name.trim();
  const description = details.description.trim();
  assertNameLength(name);
  assertDescriptionLength(description);
  return { ...details, name, description };
}

function assertNameLength(name: string): void {
  if (name.length < TOOL_NAME_MIN_LENGTH || name.length > TOOL_NAME_MAX_LENGTH) {
    throw new InvalidInputError(
      `Tool name must be ${TOOL_NAME_MIN_LENGTH} to ${TOOL_NAME_MAX_LENGTH} characters.`,
    );
  }
}

function assertDescriptionLength(description: string): void {
  if (description.length > TOOL_DESCRIPTION_MAX_LENGTH) {
    throw new InvalidInputError(`Description must be at most ${TOOL_DESCRIPTION_MAX_LENGTH} characters.`);
  }
}
