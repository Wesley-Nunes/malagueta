import type { ReactElement } from "react";

import { timelineBarLabel, timelineBarState } from "@/app/lib/plan-copy";
import {
  minutesIntoWindow,
  type TimelineScales,
  type TimelineWindow,
} from "@/app/lib/plan-timeline";

import type { PlanEntry } from "@/domain/plan/generate-plan";

type TimelineBarProps = {
  entry: PlanEntry;
  entries: readonly PlanEntry[];
  timelineWindow: TimelineWindow;
  scales: TimelineScales;
  now: Date;
};

const STATE_CLASSES = {
  upcoming: "bg-timeline-upcoming text-mark-muted",
  active: "bg-timeline-active text-on-accent",
  complete: "bg-timeline-complete text-on-accent",
  overdue: "bg-timeline-overdue text-on-accent",
} as const;

function barWidthPx(entry: PlanEntry, pxPerMin: number): number {
  return Math.max(2, entry.durationMin * pxPerMin);
}

export function TimelineBar({
  entry,
  entries,
  timelineWindow,
  scales,
  now,
}: TimelineBarProps): ReactElement {
  const state = timelineBarState(entry, now, entries);
  const startColumn =
    Math.round(minutesIntoWindow(entry.start, timelineWindow)) + 1;
  const columnSpan = Math.max(1, entry.durationMin);
  const showMobile = barWidthPx(entry, scales.mobile.pxPerMin) >= 12;
  const showTablet = barWidthPx(entry, scales.tablet.pxPerMin) >= 12;
  const showDesktop = barWidthPx(entry, scales.desktop.pxPerMin) >= 12;
  const estimated = entry.durationKind === "estimate";
  const markVisibility = [
    showMobile ? "inline" : "hidden",
    showTablet ? "tablet:inline" : "tablet:hidden",
    showDesktop ? "desktop:inline" : "desktop:hidden",
  ].join(" ");

  return (
    <div
      role="img"
      aria-label={timelineBarLabel(entry, state)}
      data-timeline-bar
      data-state={state}
      className={`flex h-[var(--size-bar-height)] items-center justify-end overflow-hidden rounded-control ${STATE_CLASSES[state]}`}
      style={{
        gridColumn: `${startColumn} / span ${columnSpan}`,
        minWidth: "2px",
      }}
    >
      {estimated ? (
        <span
          aria-hidden="true"
          data-estimate-mark
          className={`type-label-sm mr-1 select-none leading-none ${markVisibility}`}
        >
          ~
        </span>
      ) : null}
    </div>
  );
}
