import { SealCheckIcon } from "@phosphor-icons/react/ssr";
import { Badge } from "@/components/ui/Badge";

export function TrustedLenderBadge() {
  return (
    <Badge tone="brand">
      <SealCheckIcon aria-hidden weight="fill" className="size-3.5" /> Trusted Lender
    </Badge>
  );
}
