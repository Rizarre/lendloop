"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, LoadingState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import type { ToolDetails } from "@/convex/model/tools/types";
import { usePendingAction } from "@/lib/hooks/usePendingAction";
import { MyListingCard } from "./MyListingCard";
import { ToolForm } from "./ToolForm";

export function MyListings() {
  const tools = useQuery(api.tools.listMine);
  const [isCreating, setIsCreating] = useState(false);
  return (
    <>
      <PageHeader
        title="My listings"
        description="Tools you lend. Unlist one to pause new requests without losing it."
        action={!isCreating && <Button onClick={() => setIsCreating(true)}>List a tool</Button>}
      />
      {isCreating && <CreateToolCard onDone={() => setIsCreating(false)} />}
      {tools === undefined && <LoadingState label="Loading your listings…" />}
      {tools?.length === 0 && !isCreating && (
        <EmptyState title="You haven't listed anything yet">
          A ladder, a tent, a pasta maker: neighbors will ask.
        </EmptyState>
      )}
      <ul className="mt-4 flex flex-col gap-4">
        {tools?.map((tool) => (
          <li key={tool._id}>
            <MyListingCard tool={tool} />
          </li>
        ))}
      </ul>
    </>
  );
}

function CreateToolCard({ onDone }: { onDone: () => void }) {
  const createTool = usePendingAction(useMutation(api.tools.create));
  async function handleSubmit(details: ToolDetails) {
    if (await createTool.run(details)) onDone();
  }
  return (
    <Card className="mb-4">
      <h2 className="mb-4 font-semibold">List a tool</h2>
      <ToolForm
        submitLabel="List it"
        isPending={createTool.isPending}
        error={createTool.error}
        onSubmit={handleSubmit}
        onCancel={onDone}
      />
    </Card>
  );
}
