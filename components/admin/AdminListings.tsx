"use client";

import { useMutation, useQuery } from "convex/react";
import { ToolPhoto } from "@/components/tools/ToolPhoto";
import { TrustedLenderBadge } from "@/components/tools/TrustedLenderBadge";
import { Badge } from "@/components/ui/Badge";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { ErrorNotice, LoadingState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import { TOOL_CATEGORY_LABELS } from "@/convex/model/tools/catalog";
import type { AdminToolView } from "@/convex/model/tools/types";
import { usePendingAction } from "@/lib/hooks/usePendingAction";
import { AdminSection, EMPTY_ROW_CLASSES, ROW_CLASSES } from "./AdminSection";

export function AdminListings() {
  const tools = useQuery(api.admin.listAllTools);
  return (
    <AdminSection title="All listings" count={tools?.length}>
      {tools === undefined && <LoadingState />}
      {tools?.length === 0 && <p className={EMPTY_ROW_CLASSES}>No listings yet.</p>}
      <ul>
        {tools?.map((tool) => (
          <ListingRow key={tool._id} tool={tool} />
        ))}
      </ul>
    </AdminSection>
  );
}

function ListingRow({ tool }: { tool: AdminToolView }) {
  const removeListing = usePendingAction(useMutation(api.admin.removeListing));
  return (
    <li className={ROW_CLASSES}>
      <div className="flex min-w-0 items-center gap-4">
        <ToolPhoto
          photoUrl={tool.photoUrl}
          alt=""
          category={tool.category}
          className="aspect-4/3 w-16 shrink-0 rounded-xl"
        />
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            {tool.name} {!tool.isListed && <Badge>Unlisted</Badge>}
          </p>
          <p className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            {TOOL_CATEGORY_LABELS[tool.category]} · {tool.owner.name}{" "}
            {tool.owner.trustedLender && <TrustedLenderBadge />}
          </p>
          {removeListing.error && <ErrorNotice message={removeListing.error} />}
        </div>
      </div>
      <ConfirmButton
        label="Remove"
        confirmLabel="Remove listing"
        isPending={removeListing.isPending}
        onConfirm={() => removeListing.run({ toolId: tool._id })}
      />
    </li>
  );
}
