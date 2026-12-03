"use client";

import { MagnifyingGlassIcon, ToolboxIcon } from "@phosphor-icons/react/ssr";
import { useQuery } from "convex/react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import type { BrowseToolView } from "@/convex/model/tools/types";
import { LISTINGS_ROUTE } from "@/lib/navigation/routes";
import { DEFAULT_TOOL_FILTERS } from "@/lib/tools/browseOptions";
import { selectTools } from "@/lib/tools/browseTools";
import { countByCategory } from "@/lib/tools/toolSearch";
import type { ToolFilters } from "@/lib/tools/types";
import { BrowseToolCard } from "./BrowseToolCard";
import { CategoryChips } from "./CategoryChips";
import { SortMenu } from "./SortMenu";
import { ToolDialog } from "./ToolDialog";
import { TOOL_GRID_CLASSES, ToolGridSkeleton } from "./ToolGridSkeleton";
import { ToolSearchField } from "./ToolSearchField";
import type { SelectedTool } from "./types";
import { useSelectedTool } from "./useSelectedTool";

export function ToolBrowser() {
  const tools = useQuery(api.tools.browse);
  const [filters, setFilters] = useState<ToolFilters>(DEFAULT_TOOL_FILTERS);
  const selection = useSelectedTool();
  const visibleTools = useMemo(() => selectTools(tools ?? [], filters), [tools, filters]);
  const counts = useMemo(() => countByCategory(tools ?? [], filters.query), [tools, filters.query]);
  const changeFilters = (changes: Partial<ToolFilters>) => setFilters((current) => ({ ...current, ...changes }));
  const isFiltered = filters.query.trim() !== "" || filters.category !== null;

  return (
    <>
      <PageHeader
        title="Browse tools"
        description="Everything your neighbors are lending, and whether it's free now."
      />
      <div className="flex flex-col gap-4">
        <ToolSearchField query={filters.query} onChange={(query) => changeFilters({ query })} />
        <CategoryChips
          selected={filters.category}
          counts={counts}
          onSelect={(category) => changeFilters({ category })}
        />
      </div>
      <div className="mb-5 mt-6 flex min-h-9 flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-ink-muted">
          {tools && describeResults(visibleTools.length, tools.length)}
        </p>
        <SortMenu sortOrder={filters.sortOrder} onChange={(sortOrder) => changeFilters({ sortOrder })} />
      </div>
      {tools === undefined && <ToolGridSkeleton />}
      {tools?.length === 0 && <NothingListed />}
      {tools && tools.length > 0 && visibleTools.length === 0 && (
        <NothingMatches canClear={isFiltered} onClear={() => changeFilters({ query: "", category: null })} />
      )}
      <ToolGrid tools={visibleTools} selection={selection} />
      <ToolDialog tools={tools} selection={selection} />
    </>
  );
}

function ToolGrid({ tools, selection }: { tools: BrowseToolView[]; selection: SelectedTool }) {
  if (tools.length === 0) return null;
  return (
    <ul className={TOOL_GRID_CLASSES}>
      {tools.map((tool) => (
        <li key={tool._id}>
          <BrowseToolCard tool={tool} href={selection.hrefFor(tool._id)} onOpen={() => selection.open(tool._id)} />
        </li>
      ))}
    </ul>
  );
}

function NothingListed() {
  return (
    <EmptyState
      title="No tools listed yet"
      icon={<ToolboxIcon aria-hidden weight="duotone" className="size-6" />}
      action={<ButtonLink href={LISTINGS_ROUTE}>List one of yours</ButtonLink>}
    >
      Be the first on the street: a ladder, a tent, a stand mixer.
    </EmptyState>
  );
}

function NothingMatches({ canClear, onClear }: { canClear: boolean; onClear: () => void }) {
  return (
    <EmptyState
      title="Nothing matches"
      icon={<MagnifyingGlassIcon aria-hidden weight="duotone" className="size-6" />}
      action={
        canClear && (
          <Button variant="secondary" onClick={onClear}>
            Clear search and category
          </Button>
        )
      }
    >
      Try a shorter word or another category.
    </EmptyState>
  );
}

function describeResults(shown: number, total: number): string {
  const noun = total === 1 ? "tool" : "tools";
  return shown === total ? `${total} ${noun}` : `${shown} of ${total} ${noun}`;
}
