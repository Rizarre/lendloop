"use client";

import { BorrowRequestForm } from "@/components/loans/BorrowRequestForm";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Dialog } from "@/components/ui/Dialog";
import { TOOL_CATEGORY_LABELS, TOOL_CONDITION_LABELS } from "@/convex/model/tools/catalog";
import type { BrowseToolView } from "@/convex/model/tools/types";
import { formatDateRange } from "@/lib/format/dates";
import { LISTINGS_ROUTE } from "@/lib/navigation/routes";
import { AvailabilityBadge } from "./AvailabilityBadge";
import { ToolPhoto } from "./ToolPhoto";
import { TrustedLenderBadge } from "./TrustedLenderBadge";
import type { SelectedTool } from "./types";

const TITLE_ID = "tool-dialog-title";

interface ToolDialogProps {
  /** Undefined while the list loads; the dialog waits for it rather than flash "not found". */
  tools: BrowseToolView[] | undefined;
  selection: SelectedTool;
}

export function ToolDialog({ tools, selection }: ToolDialogProps) {
  const tool = tools?.find((candidate) => candidate._id === selection.selectedId);
  const isOpen = selection.selectedId !== null && tools !== undefined;
  return (
    <Dialog isOpen={isOpen} onClose={selection.close} labelledBy={TITLE_ID} size="detail">
      {tool ? (
        <ToolDetail key={tool._id} tool={tool} onDone={selection.close} />
      ) : (
        <ToolGone onDone={selection.close} />
      )}
    </Dialog>
  );
}

function ToolDetail({ tool, onDone }: { tool: BrowseToolView; onDone: () => void }) {
  return (
    <div className="grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <ToolPhoto
        photoUrl={tool.photoUrl}
        alt={`Photo of ${tool.name}`}
        category={tool.category}
        className="aspect-4/3 w-full md:aspect-auto md:h-full md:min-h-[32rem]"
      />
      <div className="flex flex-col gap-5 p-5 sm:p-7">
        <header className="flex flex-col items-start gap-3 pr-10">
          <AvailabilityBadge availability={tool.availability} />
          <div>
            <h2 id={TITLE_ID} className="text-2xl font-semibold tracking-tight text-balance">
              {tool.name}
            </h2>
            <p className="mt-1 text-sm text-ink-subtle">
              {TOOL_CATEGORY_LABELS[tool.category]} · {TOOL_CONDITION_LABELS[tool.condition]} condition
            </p>
          </div>
        </header>
        <Lender tool={tool} />
        {tool.description && <p className="max-w-[60ch] text-ink-muted">{tool.description}</p>}
        <BookedDates tool={tool} />
        <div className="mt-auto border-t border-line pt-5">
          {tool.isMine ? <OwnListingNote /> : <BorrowRequestForm tool={tool} onDone={onDone} />}
        </div>
      </div>
    </div>
  );
}

function Lender({ tool }: { tool: BrowseToolView }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar name={tool.owner.name} size="medium" />
      <div>
        <p className="text-xs text-ink-subtle">Lent by</p>
        <p className="font-semibold">{tool.isMine ? "You" : tool.owner.name}</p>
      </div>
      {tool.owner.trustedLender && <TrustedLenderBadge />}
    </div>
  );
}

function BookedDates({ tool }: { tool: BrowseToolView }) {
  if (tool.bookedRanges.length === 0) return <p className="text-sm text-ink-muted">No bookings yet: any dates work.</p>;
  const ranges = tool.bookedRanges.map((range) => formatDateRange(range.startDate, range.endDate)).join(", ");
  return <p className="text-sm text-ink-muted">Booked: {ranges}</p>;
}

function OwnListingNote() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-ink-muted">This is your listing.</p>
      <ButtonLink href={LISTINGS_ROUTE} variant="secondary">
        Manage my listings
      </ButtonLink>
    </div>
  );
}

/** The address names a tool that was unlisted or removed since the link was made. */
function ToolGone({ onDone }: { onDone: () => void }) {
  return (
    <div className="flex flex-col items-start gap-4 p-7">
      <h2 id={TITLE_ID} className="pr-10 text-xl font-semibold">
        This tool is no longer listed
      </h2>
      <p className="text-ink-muted">Its owner unlisted or removed it. The other tools are still here.</p>
      <Button onClick={onDone}>Back to the tools</Button>
    </div>
  );
}
