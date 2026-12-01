"use client";

import { useQuery } from "convex/react";
import { EmptyState, LoadingState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import { TOOL_CATEGORY_LABELS } from "@/convex/model/tools/catalog";

export function PublicToolList() {
  const tools = useQuery(api.tools.listPublic);
  if (tools === undefined) return <LoadingState label="Loading tools…" />;
  if (tools.length === 0) return <EmptyState title="Nothing listed yet">Be the first to lend something.</EmptyState>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool, index) => (
        // The public view has no ids on purpose, and the list is read-only, so the position is a fine key.
        <li key={`${tool.name}-${index}`} className="rounded-xl border border-stone-200 bg-white px-4 py-3">
          <p className="font-medium">{tool.name}</p>
          <p className="text-sm text-stone-500">{TOOL_CATEGORY_LABELS[tool.category]}</p>
        </li>
      ))}
    </ul>
  );
}
