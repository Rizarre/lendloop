"use client";

import type { MouseEvent } from "react";
import { TOOL_CATEGORY_LABELS, TOOL_CONDITION_LABELS } from "@/convex/model/tools/catalog";
import type { BrowseToolView } from "@/convex/model/tools/types";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { LenderLine } from "./LenderLine";
import { ToolPhoto } from "./ToolPhoto";

interface BrowseToolCardProps {
  tool: BrowseToolView;
  /** The address that opens this tool's dialog, so the card is a real link. */
  href: string;
  onOpen: () => void;
}

export function BrowseToolCard({ tool, href, onOpen }: BrowseToolCardProps) {
  // Ctrl, Cmd or middle click keep the browser's own "open in a new tab".
  function openInPlace(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onOpen();
  }

  return (
    <a href={href} onClick={openInPlace} className="group flex flex-col gap-3 rounded-2xl outline-offset-4">
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-sunken">
        <ToolPhoto
          photoUrl={tool.photoUrl}
          alt=""
          category={tool.category}
          className="size-full transition-transform duration-300 ease-out-expo group-hover:scale-105 motion-reduce:transition-none"
        />
        <div className="absolute left-3 top-3">
          <AvailabilityBadge availability={tool.availability} />
        </div>
      </div>
      <div className="flex flex-col gap-1 px-1">
        <h3 className="truncate font-semibold text-ink group-hover:underline">{tool.name}</h3>
        <p className="text-sm text-ink-subtle">
          {TOOL_CATEGORY_LABELS[tool.category]} · {TOOL_CONDITION_LABELS[tool.condition]}
        </p>
        <LenderLine tool={tool} />
      </div>
    </a>
  );
}
