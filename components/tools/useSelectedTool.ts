"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useRef } from "react";
import type { SelectedTool } from "./types";

const TOOL_PARAM = "tool";

/**
 * Which tool's dialog is open lives in the address (`?tool=<id>`), so the
 * browser's Back button closes it and the link can be opened in a new tab.
 */
export function useSelectedTool(): SelectedTool {
  const pathname = usePathname();
  const selectedId = useSearchParams().get(TOOL_PARAM);
  const wasOpenedHere = useRef(false);
  const hrefFor = (toolId: string) => `${pathname}?${TOOL_PARAM}=${encodeURIComponent(toolId)}`;

  function open(toolId: string) {
    wasOpenedHere.current = true;
    window.history.pushState(null, "", hrefFor(toolId));
  }

  // Going back undoes our own history entry. A dialog reached from a pasted link has none to undo.
  function close() {
    if (wasOpenedHere.current) {
      wasOpenedHere.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, "", pathname);
    }
  }

  return { selectedId, hrefFor, open, close };
}
