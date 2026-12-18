import type { Plan, PlanEntry } from "../../domain/plan/generate-plan";

export type TimelineStepRow = {
  key: string;
  stepId: string;
  stepName: string;
  actions: PlanEntry[];
  start: Date;
  end: Date;
};

export type TimelineWindow = {
  start: Date;
  end: Date;
  minutes: number;
  ticks: Date[];
};

export type TimelineScale = {
  pxPerMin: number;
  trackWidthPx: number;
  viewportPx: number;
  overflows: boolean;
};

export type TimelineScales = {
  mobile: TimelineScale;
  tablet: TimelineScale;
  desktop: TimelineScale;
};

const MINUTE_MS = 60_000;
const HALF_HOUR_MINUTES = 30;
const MIN_MOBILE_PX_PER_MIN = 4;
const MIN_SCALE_PX_PER_MIN = 2;
const MOBILE_TRACK_VIEWPORT = 206;
const TABLET_TRACK_VIEWPORT = 264;
const DESKTOP_TRACK_VIEWPORT = 720;

function byStartThenEnd(a: PlanEntry, b: PlanEntry): number {
  return (
    a.start.getTime() - b.start.getTime() || a.end.getTime() - b.end.getTime()
  );
}

function floorToHalfHour(date: Date): Date {
  const result = new Date(date.getTime());
  result.setSeconds(0, 0);
  result.setMinutes(
    result.getMinutes() - (result.getMinutes() % HALF_HOUR_MINUTES),
  );

  return result;
}

function ceilToHalfHour(date: Date): Date {
  const result = new Date(date.getTime());
  const hasPartialMinute =
    result.getSeconds() !== 0 || result.getMilliseconds() !== 0;
  result.setSeconds(0, 0);
  const remainder = result.getMinutes() % HALF_HOUR_MINUTES;

  if (remainder !== 0 || hasPartialMinute) {
    result.setMinutes(
      result.getMinutes() + (HALF_HOUR_MINUTES - remainder),
    );
  }

  return result;
}

function makeScale(
  viewportPx: number,
  rangeMinutes: number,
  fixedPxPerMin?: number,
): TimelineScale {
  if (fixedPxPerMin !== undefined) {
    const trackWidthPx = rangeMinutes * fixedPxPerMin;

    return {
      pxPerMin: fixedPxPerMin,
      trackWidthPx,
      viewportPx,
      overflows: trackWidthPx > viewportPx,
    };
  }

  const fittedPxPerMin = viewportPx / rangeMinutes;

  if (fittedPxPerMin >= MIN_SCALE_PX_PER_MIN) {
    return {
      pxPerMin: fittedPxPerMin,
      trackWidthPx: viewportPx,
      viewportPx,
      overflows: false,
    };
  }

  const trackWidthPx = rangeMinutes * MIN_SCALE_PX_PER_MIN;

  return {
    pxPerMin: MIN_SCALE_PX_PER_MIN,
    trackWidthPx,
    viewportPx,
    overflows: trackWidthPx > viewportPx,
  };
}

/**
 * One row per step, ordered by the step's first action start. Actions inside
 * a row are ordered by start and end time.
 */
export function buildTimelineRows(
  entries: readonly PlanEntry[],
): TimelineStepRow[] {
  const rows = new Map<string, TimelineStepRow>();

  for (const entry of entries) {
    const key = `${entry.recipeSlug}:${entry.stepId}`;
    const existing = rows.get(key);

    if (existing === undefined) {
      rows.set(key, {
        key,
        stepId: entry.stepId,
        stepName: entry.stepName,
        actions: [entry],
        start: entry.start,
        end: entry.end,
      });
      continue;
    }

    existing.actions.push(entry);
  }

  return [...rows.values()]
    .map((row) => {
      const actions = [...row.actions].sort(byStartThenEnd);

      return {
        ...row,
        actions,
        start: new Date(
          Math.min(...actions.map((action) => action.start.getTime())),
        ),
        end: new Date(
          Math.max(...actions.map((action) => action.end.getTime())),
        ),
      };
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

/**
 * Window starts at the previous half hour before the first action and ends at
 * the next half hour after serve time plus 30 minutes.
 */
export function computeTimelineWindow(
  firstActionStart: Date,
  serveTime: Date,
): TimelineWindow {
  const start = floorToHalfHour(firstActionStart);
  const end = ceilToHalfHour(
    new Date(serveTime.getTime() + HALF_HOUR_MINUTES * MINUTE_MS),
  );
  const minutes = Math.round((end.getTime() - start.getTime()) / MINUTE_MS);
  const ticks: Date[] = [];

  for (
    let offset = 0;
    offset <= minutes;
    offset += HALF_HOUR_MINUTES
  ) {
    ticks.push(new Date(start.getTime() + offset * MINUTE_MS));
  }

  return { start, end, minutes, ticks };
}

export function timelineScales(rangeMinutes: number): TimelineScales {
  return {
    mobile: makeScale(
      MOBILE_TRACK_VIEWPORT,
      rangeMinutes,
      MIN_MOBILE_PX_PER_MIN,
    ),
    tablet: makeScale(TABLET_TRACK_VIEWPORT, rangeMinutes),
    desktop: makeScale(DESKTOP_TRACK_VIEWPORT, rangeMinutes),
  };
}

export function minutesIntoWindow(
  time: Date,
  timelineWindow: TimelineWindow,
): number {
  return (time.getTime() - timelineWindow.start.getTime()) / MINUTE_MS;
}

export function timeFraction(
  time: Date,
  timelineWindow: TimelineWindow,
): number {
  return minutesIntoWindow(time, timelineWindow) / timelineWindow.minutes;
}

/**
 * Fraction of the track where the now line sits; null before the plan starts.
 * The line stays inside the track up to the end of the timeline window, so it
 * can show a completion time later than the planned serve time.
 */
export function nowLineFraction(
  plan: Pick<Plan, "start" | "serveTime">,
  now: Date,
  timelineWindow: TimelineWindow = computeTimelineWindow(
    plan.start,
    plan.serveTime,
  ),
): number | null {
  if (now.getTime() < plan.start.getTime()) {
    return null;
  }

  const clamped = Math.min(
    Math.max(now.getTime(), timelineWindow.start.getTime()),
    timelineWindow.end.getTime(),
  );

  return (
    (clamped - timelineWindow.start.getTime()) /
    (timelineWindow.end.getTime() - timelineWindow.start.getTime())
  );
}
