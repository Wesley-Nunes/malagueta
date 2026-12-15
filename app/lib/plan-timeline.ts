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
  windowMinutes: number,
  fixedPxPerMin?: number,
): TimelineScale {
  if (fixedPxPerMin !== undefined) {
    const trackWidthPx = windowMinutes * fixedPxPerMin;

    return {
      pxPerMin: fixedPxPerMin,
      trackWidthPx,
      viewportPx,
      overflows: trackWidthPx > viewportPx,
    };
  }

  const fittedPxPerMin = viewportPx / windowMinutes;

  if (fittedPxPerMin >= MIN_SCALE_PX_PER_MIN) {
    return {
      pxPerMin: fittedPxPerMin,
      trackWidthPx: viewportPx,
      viewportPx,
      overflows: false,
    };
  }

  const trackWidthPx = windowMinutes * MIN_SCALE_PX_PER_MIN;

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

export function timelineScales(windowMinutes: number): TimelineScales {
  return {
    mobile: makeScale(
      MOBILE_TRACK_VIEWPORT,
      windowMinutes,
      MIN_MOBILE_PX_PER_MIN,
    ),
    tablet: makeScale(TABLET_TRACK_VIEWPORT, windowMinutes),
    desktop: makeScale(DESKTOP_TRACK_VIEWPORT, windowMinutes),
  };
}

export function timeFraction(time: Date, window: TimelineWindow): number {
  return (
    (time.getTime() - window.start.getTime()) /
    (window.end.getTime() - window.start.getTime())
  );
}

/**
 * Fraction of the track where the now line sits; null before the plan starts.
 * The line stays inside the track and parks at serve time once the plan ends.
 */
export function nowLineFraction(
  plan: Pick<Plan, "start" | "serveTime">,
  now: Date,
): number | null {
  if (now.getTime() < plan.start.getTime()) {
    return null;
  }

  const window = computeTimelineWindow(plan.start, plan.serveTime);
  const capped = Math.min(now.getTime(), plan.serveTime.getTime());
  const clamped = Math.min(
    Math.max(capped, window.start.getTime()),
    window.end.getTime(),
  );

  return (
    (clamped - window.start.getTime()) /
    (window.end.getTime() - window.start.getTime())
  );
}
