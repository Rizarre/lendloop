"use client";

import { useMutation } from "convex/react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { ErrorNotice } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import type { MyToolView, ToolDetails } from "@/convex/model/tools/types";
import { usePendingAction } from "@/lib/hooks/usePendingAction";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { ToolForm } from "./ToolForm";
import { ToolSummary } from "./ToolSummary";

export function MyListingCard({ tool }: { tool: MyToolView }) {
  const [isEditing, setIsEditing] = useState(false);
  const updateTool = usePendingAction(useMutation(api.tools.update));
  const removeTool = usePendingAction(useMutation(api.tools.remove));
  const details = pickDetails(tool);
  const actionError = updateTool.error ?? removeTool.error;

  // Each action clears the other's message, so a refused delete doesn't linger after a successful unlist.
  async function saveEdits(edited: ToolDetails) {
    removeTool.clearError();
    if (await updateTool.run({ toolId: tool._id, isListed: tool.isListed, ...edited })) setIsEditing(false);
  }

  async function toggleListed() {
    removeTool.clearError();
    await updateTool.run({ toolId: tool._id, isListed: !tool.isListed, ...details });
  }

  async function deleteListing() {
    updateTool.clearError();
    await removeTool.run({ toolId: tool._id });
  }

  if (isEditing) {
    return (
      <Card>
        <ToolForm
          initial={details}
          submitLabel="Save changes"
          isPending={updateTool.isPending}
          error={updateTool.error}
          onSubmit={saveEdits}
          onCancel={() => setIsEditing(false)}
        />
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <ToolSummary tool={tool} />
        <div className="flex flex-wrap gap-2">
          {tool.isListed ? <AvailabilityBadge availability={tool.availability} /> : <Badge>Unlisted</Badge>}
          {tool.openRequestCount > 0 && (
            <Link href="/incoming">
              <Badge tone="blue">
                {tool.openRequestCount} pending request{tool.openRequestCount === 1 ? "" : "s"}
              </Badge>
            </Link>
          )}
        </div>
      </div>
      {actionError && <ErrorNotice message={actionError} />}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setIsEditing(true)}>
          Edit
        </Button>
        <Button variant="secondary" isPending={updateTool.isPending} onClick={toggleListed}>
          {tool.isListed ? "Unlist" : "List again"}
        </Button>
        <ConfirmButton
          label="Delete"
          confirmLabel="Delete for good"
          isPending={removeTool.isPending}
          onConfirm={deleteListing}
        />
      </div>
    </Card>
  );
}

function pickDetails({ name, category, condition, description }: MyToolView): ToolDetails {
  return { name, category, condition, description };
}
