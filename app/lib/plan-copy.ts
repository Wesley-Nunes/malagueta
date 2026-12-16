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

function entryKey(entry: PlanEntry): string {
  return `${entry.recipeSlug}:${entry.actionId}`;
}

function isBlockedByOverdueDependency(
  entry: PlanEntry,
  now: Date,
  byKey: ReadonlyMap<string, PlanEntry>,
  blockedCache: Map<string, boolean>,
  visiting: Set<string>,
): boolean {
  const key = entryKey(entry);
  const cached = blockedCache.get(key);

  if (cached !== undefined) {
    return cached;
  }

  if (visiting.has(key)) {
    return false;
  }

  visiting.add(key);
  let blocked = false;

  for (const dependencyId of entry.dependsOn) {
    const dependency = byKey.get(`${entry.recipeSlug}:${dependencyId}`);

    if (dependency === undefined) {
      continue;
    }

    const dependencyBlocked = isBlockedByOverdueDependency(
      dependency,
      now,
      byKey,
      blockedCache,
      visiting,
    );
    const dependencyOverdue =
      dependency.durationKind === "fixed" &&
      now.getTime() >= dependency.end.getTime();

    if (dependencyBlocked || dependencyOverdue) {
      blocked = true;
      break;
    }
  }

  visiting.delete(key);
  blockedCache.set(key, blocked);
  return blocked;
}

/**
 * Without completed actions, an action blocked behind an overdue dependency
 * stays Upcoming, even inside or after its own planned window. Otherwise an
 * estimated action past its planned end stays Active (Check doneness), and a
 * fixed action past its planned end becomes Overdue.
 */
export function timelineBarState(
  entry: PlanEntry,
  now: Date,
  entries: readonly PlanEntry[] = [],
): TimelineBarState {
  if (now.getTime() < entry.start.getTime()) {
    return "upcoming";
  }

  if (entries.length > 0) {
    const byKey = new Map(
      entries.map((candidate) => [entryKey(candidate), candidate]),
    );

    if (
      isBlockedByOverdueDependency(entry, now, byKey, new Map(), new Set())
    ) {
      return "upcoming";
    }
  }

  if (now.getTime() < entry.end.getTime()) {
    return "active";
  }

  return entry.durationKind === "estimate" ? "active" : "overdue";
}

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
