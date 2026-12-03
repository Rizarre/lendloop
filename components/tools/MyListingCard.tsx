"use client";

import { EyeIcon, EyeSlashIcon, PencilSimpleIcon } from "@phosphor-icons/react/ssr";
import { useMutation } from "convex/react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { ErrorNotice } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import { TOOL_CATEGORY_LABELS, TOOL_CONDITION_LABELS } from "@/convex/model/tools/catalog";
import type { MyToolView } from "@/convex/model/tools/types";
import { usePendingAction } from "@/lib/hooks/usePendingAction";
import { INCOMING_ROUTE } from "@/lib/navigation/routes";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { EditListingDialog, pickDetails } from "./ListingDialogs";
import { ToolPhoto } from "./ToolPhoto";

export function MyListingCard({ tool }: { tool: MyToolView }) {
  const [isEditing, setIsEditing] = useState(false);
  const updateTool = usePendingAction(useMutation(api.tools.update));
  const removeTool = usePendingAction(useMutation(api.tools.remove));
  const actionError = updateTool.error ?? removeTool.error;

  // Each action clears the other's message, so a refused delete doesn't linger after a successful unlist.
  async function toggleListed() {
    removeTool.clearError();
    await updateTool.run({ toolId: tool._id, isListed: !tool.isListed, ...pickDetails(tool) });
  }

  async function deleteListing() {
    updateTool.clearError();
    await removeTool.run({ toolId: tool._id });
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="relative aspect-4/3 bg-sunken">
        <ToolPhoto
          photoUrl={tool.photoUrl}
          alt=""
          category={tool.category}
          className={`size-full ${tool.isListed ? "" : "opacity-45 grayscale"}`}
        />
        <div className="absolute left-3 top-3">
          {tool.isListed ? <AvailabilityBadge availability={tool.availability} /> : <Badge>Unlisted</Badge>}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="truncate font-semibold">{tool.name}</h3>
          <p className="text-sm text-ink-subtle">
            {TOOL_CATEGORY_LABELS[tool.category]} · {TOOL_CONDITION_LABELS[tool.condition]}
          </p>
        </div>
        {tool.openRequestCount > 0 && (
          <Link href={INCOMING_ROUTE} className="self-start rounded-full">
            <Badge tone="info">
              {tool.openRequestCount} pending request{tool.openRequestCount === 1 ? "" : "s"}
            </Badge>
          </Link>
        )}
        {actionError && <ErrorNotice message={actionError} />}
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          <Button variant="secondary" onClick={() => setIsEditing(true)}>
            <PencilSimpleIcon aria-hidden weight="bold" className="size-4" />
            Edit
          </Button>
          <Button variant="secondary" isPending={updateTool.isPending} onClick={toggleListed}>
            {tool.isListed ? (
              <EyeSlashIcon aria-hidden weight="bold" className="size-4" />
            ) : (
              <EyeIcon aria-hidden weight="bold" className="size-4" />
            )}
            {tool.isListed ? "Unlist" : "List again"}
          </Button>
          <ConfirmButton
            label="Delete"
            confirmLabel="Delete for good"
            isPending={removeTool.isPending}
            onConfirm={deleteListing}
          />
        </div>
      </div>
      <EditListingDialog tool={tool} isOpen={isEditing} onClose={() => setIsEditing(false)} />
    </article>
  );
}
