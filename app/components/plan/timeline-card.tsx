import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactElement,
} from "react";

import { JumpToNowButton } from "./jump-to-now-button";
import { TimelineBar } from "./timeline-bar";

import type { TimelineBarState } from "@/app/lib/plan-copy";
import { actionKey } from "@/app/lib/plan-execution";
import { scrollTimelineToNow } from "@/app/lib/plan-timeline-scroll";
import {
  buildTimelineRows,
  computeTimelineWindow,
  nowLineFraction,
  timelineScales,
  type TimelineWindow,
} from "@/app/lib/plan-timeline";
import { formatClockTime } from "@/app/lib/serve-time";

import type { Plan } from "@/domain/plan/generate-plan";

type TimelineCardProps = {
  plan: Plan;
  now: Date;
  barStates: ReadonlyMap<string, TimelineBarState>;
  isComplete: boolean;
  completedAt: string | null;
};

type TimelineCssVars = CSSProperties & {
  "--timeline-track-mobile": string;
  "--timeline-track-tablet": string;
  "--timeline-track-desktop": string;
  "--timeline-content-mobile": string;
  "--timeline-content-tablet": string;
  "--timeline-content-desktop": string;
  "--now-left-mobile": string;
  "--now-left-tablet": string;
  "--now-left-desktop": string;
};

const SCROLL_ID = "plan-timeline-scroll";
const LABEL_WIDTH_VAR = "var(--size-timeline-label-width)";

function visibilityClass(
  mobile: boolean,
  tablet: boolean,
  desktop: boolean,
): string {
  return [
    mobile ? "inline-flex" : "hidden",
    tablet ? "tablet:inline-flex" : "tablet:hidden",
    desktop ? "desktop:inline-flex" : "desktop:hidden",
  ].join(" ");
}

function tickAlignment(index: number, total: number): string {
  if (index === 0) {
    return "text-left";
  }

  if (index === total - 1) {
    return "text-right";
  }

  return "text-center";
}

function trackStyle(timelineWindow: TimelineWindow): CSSProperties {
  return {
    gridTemplateColumns: `repeat(${timelineWindow.minutes}, minmax(0, 1fr))`,
  };
}

export function TimelineCard({
  plan,
  now,
  barStates,
  isComplete,
  completedAt,
}: TimelineCardProps): ReactElement {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = scrollerRef.current;

    if (scroller === null) {
      return;
    }

    if (isComplete) {
      scrollTimelineToNow(scroller);
    } else {
      scroller.scrollLeft = 0;
    }
  }, [completedAt, isComplete]);

  const rows = buildTimelineRows(plan.entries);
  const baseWindow = computeTimelineWindow(plan.start, plan.serveTime);
  const completionTime = completedAt === null ? null : new Date(completedAt);
  const nowLineNow = isComplete
    ? (completionTime ?? plan.serveTime)
    : now;
  const timelineWindow =
    isComplete &&
    completionTime !== null &&
    completionTime.getTime() > baseWindow.end.getTime()
      ? computeTimelineWindow(plan.start, completionTime)
      : baseWindow;
  const scales = timelineScales(timelineWindow.minutes);
  const nowFraction = nowLineFraction(plan, nowLineNow, timelineWindow);
  const trackMobile = `${scales.mobile.trackWidthPx}px`;
  const trackTablet = `${scales.tablet.trackWidthPx}px`;
  const trackDesktop = `${scales.desktop.trackWidthPx}px`;
  const nowOffset = (trackWidthPx: number): string =>
    `${(nowFraction ?? 0) * trackWidthPx}px`;
  const style: TimelineCssVars = {
    "--timeline-track-mobile": trackMobile,
    "--timeline-track-tablet": trackTablet,
    "--timeline-track-desktop": trackDesktop,
    "--timeline-content-mobile": `calc(${LABEL_WIDTH_VAR} + ${trackMobile})`,
    "--timeline-content-tablet": `calc(${LABEL_WIDTH_VAR} + ${trackTablet})`,
    "--timeline-content-desktop": `calc(${LABEL_WIDTH_VAR} + ${trackDesktop})`,
    "--now-left-mobile": `calc(${LABEL_WIDTH_VAR} + ${nowOffset(
      scales.mobile.trackWidthPx,
    )})`,
    "--now-left-tablet": `calc(${LABEL_WIDTH_VAR} + ${nowOffset(
      scales.tablet.trackWidthPx,
    )})`,
    "--now-left-desktop": `calc(${LABEL_WIDTH_VAR} + ${nowOffset(
      scales.desktop.trackWidthPx,
    )})`,
  };
  const overflows = [
    scales.mobile.overflows,
    scales.tablet.overflows,
    scales.desktop.overflows,
  ];
  const showJump =
    !isComplete && nowFraction !== null && overflows.some((overflow) => overflow);
  const jumpVisibility = visibilityClass(
    scales.mobile.overflows,
    scales.tablet.overflows,
    scales.desktop.overflows,
  );
  const tickColumns: CSSProperties = {
    gridTemplateColumns: `repeat(${timelineWindow.ticks.length}, minmax(0, 1fr))`,
  };

  return (
    <section
      aria-labelledby="timeline-title"
      style={style}
      className="rounded-card border border-border-subtle bg-surface"
    >
      <div className="grid h-[var(--size-timeline-header-height)] grid-cols-[124px_1fr_auto] items-center px-4">
        <p
          id="timeline-title"
          className="type-eyebrow text-ink-secondary"
        >
          TIMELINE
        </p>
        <p className="type-body-sm text-ink">
          {`${formatClockTime(timelineWindow.start)}–${formatClockTime(
            timelineWindow.end,
          )}`}
        </p>
        {showJump ? (
          <JumpToNowButton
            scrollId={SCROLL_ID}
            visibilityClass={jumpVisibility}
          />
        ) : null}
      </div>

      <div
        ref={scrollerRef}
        id={SCROLL_ID}
        className="overflow-x-auto px-3 pb-[10px] tablet:px-[11px] desktop:px-[11px]"
      >
        <div className="w-[var(--timeline-content-mobile)] tablet:w-[var(--timeline-content-tablet)] desktop:w-[var(--timeline-content-desktop)]">
          <div className="flex h-[18px]">
            <div className="w-[var(--size-timeline-label-width)] shrink-0" />
            <div
              className="grid w-[var(--timeline-track-mobile)] tablet:w-[var(--timeline-track-tablet)] desktop:w-[var(--timeline-track-desktop)]"
              style={tickColumns}
            >
              {timelineWindow.ticks.map((tick, index) => (
                <span
                  key={tick.getTime()}
                  className={`type-body-sm whitespace-nowrap text-ink-secondary ${tickAlignment(
                    index,
                    timelineWindow.ticks.length,
                  )}`}
                >
                  {formatClockTime(tick)}
                </span>
              ))}
            </div>
          </div>

          {/* Relative only anchors the decorative now line; rows stay in flow. */}
          <div className="relative mt-[6px]">
            <ol aria-label="Timeline steps" className="flex flex-col gap-2">
              {rows.map((row) => (
                <li
                  key={row.key}
                  className="flex min-h-[var(--size-timeline-row-height)] items-stretch"
                >
                  <div
                    data-timeline-label
                    className="type-label-sm sticky left-0 z-10 flex w-[var(--size-timeline-label-width)] shrink-0 items-center bg-surface pr-2 text-ink"
                  >
                    {row.stepName}
                  </div>
                  <div
                    className="grid w-[var(--timeline-track-mobile)] shrink-0 items-center tablet:w-[var(--timeline-track-tablet)] desktop:w-[var(--timeline-track-desktop)]"
                    style={trackStyle(timelineWindow)}
                  >
                    {row.actions.map((entry) => (
                      <TimelineBar
                        key={entry.actionId}
                        entry={entry}
                        state={barStates.get(actionKey(entry)) ?? "upcoming"}
                        timelineWindow={timelineWindow}
                        scales={scales}
                      />
                    ))}
                  </div>
                </li>
              ))}
            </ol>
            {nowFraction !== null ? (
              <div
                aria-hidden="true"
                data-now-line
                data-now-time={formatClockTime(nowLineNow)}
                className="pointer-events-none absolute bottom-[6px] left-[var(--now-left-mobile)] top-[6px] z-[5] w-[var(--size-indicator-line)] bg-now tablet:left-[var(--now-left-tablet)] desktop:left-[var(--now-left-desktop)]"
              />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
