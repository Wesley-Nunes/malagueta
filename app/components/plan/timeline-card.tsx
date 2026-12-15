import type { CSSProperties, ReactElement } from "react";
import type { Plan } from "@/domain/plan/generate-plan";
import {
  buildTimelineRows,
  computeTimelineWindow,
  nowLineFraction,
  timelineScales,
  timeFraction,
  type TimelineWindow,
} from "@/app/lib/plan-timeline";
import { formatClockTime } from "@/app/lib/serve-time";
import { JumpToNowButton } from "./jump-to-now-button";
import { TimelineBar } from "./timeline-bar";

type TimelineCardProps = {
  plan: Plan;
  now: Date;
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

function tickStyle(
  index: number,
  total: number,
  tick: Date,
  window: TimelineWindow,
): CSSProperties {
  if (index === 0) {
    return { left: 0 };
  }

  if (index === total - 1) {
    return { right: 0 };
  }

  return {
    left: `${timeFraction(tick, window) * 100}%`,
    transform: "translateX(-50%)",
  };
}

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

export function TimelineCard({ plan, now }: TimelineCardProps): ReactElement {
  const rows = buildTimelineRows(plan.entries);
  const window = computeTimelineWindow(plan.start, plan.serveTime);
  const scales = timelineScales(window.minutes);
  const nowFraction = nowLineFraction(plan, now);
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
    nowFraction !== null && overflows.some((overflow) => overflow);
  const jumpVisibility = visibilityClass(
    scales.mobile.overflows,
    scales.tablet.overflows,
    scales.desktop.overflows,
  );

  return (
    <section
      aria-labelledby="timeline-title"
      style={style}
      className="rounded-card border border-border-subtle bg-surface"
    >
      <div className="relative h-[var(--size-timeline-header-height)]">
        <p
          id="timeline-title"
          className="type-eyebrow absolute left-4 top-1/2 -translate-y-1/2 text-ink-secondary"
        >
          TIMELINE
        </p>
        <p className="type-body-sm absolute left-[140px] top-1/2 -translate-y-1/2 text-ink">
          {`${formatClockTime(window.start)}–${formatClockTime(window.end)}`}
        </p>
        {showJump ? (
          <JumpToNowButton
            scrollId={SCROLL_ID}
            visibilityClass={jumpVisibility}
          />
        ) : null}
      </div>

      <div id={SCROLL_ID} className="overflow-x-auto px-3 pb-3">
        <div className="w-[var(--timeline-content-mobile)] tablet:w-[var(--timeline-content-tablet)] desktop:w-[var(--timeline-content-desktop)]">
          <div className="relative h-[18px]">
            <div className="absolute left-[var(--size-timeline-label-width)] top-0 h-[18px] w-[var(--timeline-track-mobile)] tablet:w-[var(--timeline-track-tablet)] desktop:w-[var(--timeline-track-desktop)]">
              {window.ticks.map((tick, index) => (
                <span
                  key={tick.getTime()}
                  className="type-body-sm absolute top-0 whitespace-nowrap text-ink-secondary"
                  style={tickStyle(index, window.ticks.length, tick, window)}
                >
                  {formatClockTime(tick)}
                </span>
              ))}
            </div>
          </div>

          <div className="relative mt-[6px]">
            <ol
              aria-label="Timeline steps"
              className="relative flex flex-col gap-2"
            >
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
                  <div className="relative w-[var(--timeline-track-mobile)] shrink-0 tablet:w-[var(--timeline-track-tablet)] desktop:w-[var(--timeline-track-desktop)]">
                    {row.actions.map((entry) => (
                      <TimelineBar
                        key={entry.actionId}
                        entry={entry}
                        entries={plan.entries}
                        window={window}
                        scales={scales}
                        now={now}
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
                className="pointer-events-none absolute bottom-[6px] left-[var(--now-left-mobile)] top-[6px] z-[5] w-[var(--size-indicator-line)] bg-now tablet:left-[var(--now-left-tablet)] desktop:left-[var(--now-left-desktop)]"
              />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
