import { Badge } from "@/components/ui/Badge";
import type { ToolAvailability } from "@/convex/model/tools/types";
import { formatDate } from "@/lib/format/dates";

export function AvailabilityBadge({ availability }: { availability: ToolAvailability }) {
  if (availability.state === "available") return <Badge tone="green">Available</Badge>;
  if (availability.overdue) return <Badge tone="red">Overdue since {formatDate(availability.until)}</Badge>;
  return <Badge tone="amber">On loan until {formatDate(availability.until)}</Badge>;
}
