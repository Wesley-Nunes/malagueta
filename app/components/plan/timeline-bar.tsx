import type { ReactElement } from "react";
import type { PlanEntry } from "@/domain/plan/generate-plan";
import { timelineBarLabel, timelineBarState } from "@/app/lib/plan-copy";
import {
  timeFraction,
  type TimelineScales,
  type TimelineWindow,
} from "@/app/lib/plan-timeline";

type TimelineBarProps = {
  entry: PlanEntry;
  entries: readonly PlanEntry[];
  window: TimelineWindow;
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
  window,
  scales,
  now,
}: TimelineBarProps): ReactElement {
  const state = timelineBarState(entry, now, entries);
  const leftPercent = timeFraction(entry.start, window) * 100;
  const widthPercent =
    (timeFraction(entry.end, window) - timeFraction(entry.start, window)) * 100;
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
      className={`absolute top-1/2 h-[var(--size-bar-height)] -translate-y-1/2 overflow-hidden rounded-control ${STATE_CLASSES[state]}`}
      style={{ left: `${leftPercent}%`, width: `${widthPercent}%`, minWidth: "2px" }}
    >
      {estimated ? (
        <span
          aria-hidden="true"
          data-estimate-mark
          className={`type-label-sm pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 select-none leading-none ${markVisibility}`}
        >
          ~
        </span>
      ) : null}
    </div>
  );
}
