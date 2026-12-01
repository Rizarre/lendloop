"use client";

import { useQuery } from "convex/react";
import { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, LoadingState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import type { ToolCategory } from "@/convex/model/tools/types";
import { BrowseToolCard } from "./BrowseToolCard";
import { CategoryFilter } from "./CategoryFilter";

export function ToolBrowser() {
  const [category, setCategory] = useState<ToolCategory | undefined>(undefined);
  const tools = useQuery(api.tools.browse, { category });
  return (
    <>
      <PageHeader title="All tools" description="Everything your neighbors are lending, and whether it's free now." />
      <CategoryFilter selected={category} onSelect={setCategory} />
      {tools === undefined && <LoadingState label="Loading tools…" />}
      {tools?.length === 0 && (
        <EmptyState title="No tools here yet">Try another category, or list one of yours.</EmptyState>
      )}
      {tools && tools.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2">
          {tools.map((tool) => (
            <li key={tool._id}>
              <BrowseToolCard tool={tool} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
