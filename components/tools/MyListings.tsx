"use client";

import { PlusIcon, ToolboxIcon } from "@phosphor-icons/react/ssr";
import { useQuery } from "convex/react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import { CreateListingDialog } from "./ListingDialogs";
import { MyListingCard } from "./MyListingCard";
import { TOOL_GRID_CLASSES, ToolGridSkeleton } from "./ToolGridSkeleton";

export function MyListings() {
  const tools = useQuery(api.tools.listMine);
  const [isCreating, setIsCreating] = useState(false);
  const listATool = (
    <Button onClick={() => setIsCreating(true)}>
      <PlusIcon aria-hidden weight="bold" className="size-4" />
      List a tool
    </Button>
  );
  return (
    <>
      <PageHeader
        title="My listings"
        description="Tools you lend. Unlist one to pause new requests without losing it."
        action={listATool}
      />
      {tools === undefined && <ToolGridSkeleton />}
      {tools?.length === 0 && (
        <EmptyState
          title="You haven't listed anything yet"
          icon={<ToolboxIcon aria-hidden weight="duotone" className="size-6" />}
          action={listATool}
        >
          A ladder, a tent, a pasta maker: neighbors will ask.
        </EmptyState>
      )}
      <ul className={TOOL_GRID_CLASSES}>
        {tools?.map((tool) => (
          <li key={tool._id}>
            <MyListingCard tool={tool} />
          </li>
        ))}
      </ul>
      <CreateListingDialog isOpen={isCreating} onClose={() => setIsCreating(false)} />
    </>
  );
}
