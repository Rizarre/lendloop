import { SealCheckIcon } from "@phosphor-icons/react/ssr";
import { Avatar } from "@/components/ui/Avatar";
import type { BrowseToolView } from "@/convex/model/tools/types";

/** Who lends the tool, in one compact line for a card. The seal marks a Trusted Lender. */
export function LenderLine({ tool }: { tool: Pick<BrowseToolView, "owner" | "isMine"> }) {
  return (
    <p className="flex items-center gap-1.5 text-sm text-ink-muted">
      <Avatar name={tool.owner.name} />
      <span className="truncate">{tool.isMine ? "You" : tool.owner.name}</span>
      {tool.owner.trustedLender && (
        <SealCheckIcon weight="fill" className="size-4 shrink-0 text-forest-600" aria-label="Trusted Lender" />
      )}
    </p>
  );
}
