import { formatResources } from "./resource-label";
import { formatClockTime } from "./serve-time";

import type { PlanEntry } from "../../domain/plan/generate-plan";

export type TimelineBarState =
  | "upcoming"
  | "active"
  | "complete"
  | "overdue";

const BAR_STATE_LABELS: Record<TimelineBarState, string> = {
  upcoming: "Upcoming",
  active: "Active",
  complete: "Complete",
  overdue: "Overdue",
};

export function timelineBarLabel(
  entry: PlanEntry,
  state: TimelineBarState,
): string {
  const range = `${formatClockTime(entry.start)}–${formatClockTime(entry.end)}`;
  const timeRange =
    entry.durationKind === "estimate" ? `About ${range}` : range;

  return `${entry.actionName}, ${timeRange}, ${formatResources(
    entry.resources,
  )}, ${BAR_STATE_LABELS[state]}`;
}
