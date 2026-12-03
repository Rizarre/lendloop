import type { BadgeTone } from "@/components/ui/Badge";
import type { AutomationActivityView, AutomationKind, AutomationStatus } from "@/convex/model/automation/types";

const LABELS: Record<AutomationKind, Record<AutomationStatus, string>> = {
  request_notification: {
    pending: "Notification queued",
    retrying: "Notification retrying",
    sent: "Notification sent",
    failed: "Notification failed",
  },
  overdue_reminder: {
    pending: "Reminder queued",
    retrying: "Reminder retrying",
    sent: "Reminder sent",
    failed: "Reminder failed",
  },
};

const TONES: Record<AutomationStatus, BadgeTone> = {
  pending: "neutral",
  retrying: "caution",
  sent: "positive",
  failed: "critical",
};

export function activityLabel(activity: AutomationActivityView): string {
  return LABELS[activity.kind][activity.status];
}

export function activityTone(activity: AutomationActivityView): BadgeTone {
  return TONES[activity.status];
}
