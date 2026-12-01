"use client";

import { useMutation, useQuery } from "convex/react";
import { TrustedLenderBadge } from "@/components/tools/TrustedLenderBadge";
import { Badge } from "@/components/ui/Badge";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { ErrorNotice, LoadingState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import type { AdminToolView } from "@/convex/model/tools/types";
import { TOOL_CATEGORY_LABELS } from "@/convex/model/tools/catalog";
import { usePendingAction } from "@/lib/hooks/usePendingAction";
import { AdminSection, ROW_CLASSES } from "./AdminSection";

export function AdminListings() {
  const tools = useQuery(api.admin.listAllTools);
  return (
    <AdminSection title="All listings">
      {tools === undefined && <LoadingState />}
      {tools?.length === 0 && <p className="px-4 py-3 text-sm text-stone-500">No listings yet.</p>}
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
      <div>
        <p className="font-medium">
          {tool.name} {!tool.isListed && <Badge>Unlisted</Badge>}
        </p>
        <p className="flex flex-wrap items-center gap-2 text-sm text-stone-500">
          {TOOL_CATEGORY_LABELS[tool.category]} · {tool.owner.name} {tool.owner.trustedLender && <TrustedLenderBadge />}
        </p>
        {removeListing.error && <ErrorNotice message={removeListing.error} />}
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
