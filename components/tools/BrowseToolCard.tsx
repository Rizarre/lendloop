"use client";

import { useState } from "react";
import { BorrowRequestForm } from "@/components/loans/BorrowRequestForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { BrowseToolView } from "@/convex/model/tools/types";
import { formatDateRange } from "@/lib/format/dates";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { ToolSummary } from "./ToolSummary";
import { TrustedLenderBadge } from "./TrustedLenderBadge";

export function BrowseToolCard({ tool }: { tool: BrowseToolView }) {
  const [isRequesting, setIsRequesting] = useState(false);
  return (
    <Card className="flex h-full flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <ToolSummary tool={tool} />
        <AvailabilityBadge availability={tool.availability} />
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm text-stone-600">
        <span>Lent by {tool.isMine ? "you" : tool.owner.name}</span>
        {tool.owner.trustedLender && <TrustedLenderBadge />}
      </div>
      {tool.bookedRanges.length > 0 && (
        <p className="text-xs text-stone-500">
          Booked: {tool.bookedRanges.map((range) => formatDateRange(range.startDate, range.endDate)).join(", ")}
        </p>
      )}
      <div className="mt-auto">
        {tool.isMine && <Badge>Your listing</Badge>}
        {!tool.isMine && !isRequesting && (
          <Button variant="secondary" onClick={() => setIsRequesting(true)}>
            Request to borrow
          </Button>
        )}
        {!tool.isMine && isRequesting && (
          <BorrowRequestForm toolId={tool._id} lenderName={tool.owner.name} onDone={() => setIsRequesting(false)} />
        )}
      </div>
    </Card>
  );
}
