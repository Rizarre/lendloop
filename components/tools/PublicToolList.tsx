"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { TOOL_CATEGORY_LABELS } from "@/convex/model/tools/catalog";
import { CATEGORY_ICONS } from "./categoryIcons";

const PLACEHOLDER_ROWS = 5;
const MESSAGE_CLASSES = "px-5 py-8 text-center text-sm text-ink-muted";

/** The signed-out board: the name and category of tools free today, and nothing else. */
export function PublicToolList() {
  const tools = useQuery(api.tools.listPublic);
  if (tools === undefined) return <LoadingRows />;
  if (tools.length === 0) return <p className={MESSAGE_CLASSES}>Nothing is free right now. Sign in to list a tool.</p>;
  return (
    <ul className="max-h-[26rem] divide-y divide-line overflow-y-auto">
      {tools.map((tool, index) => {
        const CategoryIcon = CATEGORY_ICONS[tool.category];
        return (
          // The public view has no ids on purpose, and the list is read-only, so the position is a fine key.
          <li key={`${tool.name}-${index}`} className="flex items-center gap-3.5 px-5 py-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest-100 text-forest-700">
              <CategoryIcon aria-hidden weight="duotone" className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{tool.name}</p>
              <p className="text-sm text-ink-subtle">{TOOL_CATEGORY_LABELS[tool.category]}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function LoadingRows() {
  return (
    <div role="status" aria-label="Loading tools" className="divide-y divide-line">
      {Array.from({ length: PLACEHOLDER_ROWS }, (_, index) => (
        <div key={index} className="flex items-center gap-3.5 px-5 py-3">
          <div className="skeleton size-10 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="skeleton h-3.5 w-1/2 rounded-full" />
            <div className="skeleton h-3 w-1/4 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
