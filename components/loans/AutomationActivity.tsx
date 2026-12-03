"use client";

import { Badge } from "@/components/ui/Badge";
import type { AutomationActivityView } from "@/convex/model/automation/types";
import { activityLabel, activityTone } from "@/lib/automation/describeActivity";
import { formatRelativeTime } from "@/lib/format/dates";
import { useNow } from "@/lib/hooks/useNow";

/** The bonus requirement: what the n8n automations did for this loan, e.g. "Reminder sent 2 days ago". */
export function AutomationActivity({ activity }: { activity: AutomationActivityView[] }) {
  const now = useNow();
  if (activity.length === 0) return null;
  return (
    <div className="border-t border-line pt-3">
      <p className="mb-2 text-xs font-semibold text-ink-subtle">Automation activity</p>
      <ul className="flex flex-col gap-1.5">
        {activity.map((item) => (
          <li key={`${item.kind}-${item.updatedAt}`} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <Badge tone={activityTone(item)}>{activityLabel(item)}</Badge>
            <span className="text-ink-muted">{formatRelativeTime(item.updatedAt, now)}</span>
            <span className="w-full text-xs text-ink-subtle sm:w-auto">{item.detail}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
