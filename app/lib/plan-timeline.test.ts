import { describe, expect, it } from "vitest";

import {
  buildTimelineRows,
  computeTimelineWindow,
  nowLineFraction,
  timelineScales,
  timeFraction,
} from "./plan-timeline";

import type { PlanEntry } from "@/domain/plan/generate-plan";

const at = (hours: number, minutes: number): Date =>
  new Date(2026, 11, 13, hours, minutes);

function makeEntry(
  overrides: Partial<PlanEntry> & Pick<PlanEntry, "actionId" | "stepId">,
): PlanEntry {
  return {
    recipeSlug: "test-recipe",
    recipeName: "Test recipe",
    actionName: overrides.actionId,
    instruction: "Do it.",
    componentId: "main",
    componentName: "Main",
    stepName: overrides.stepId,
    start: at(18, 0),
    end: at(18, 10),
    durationMin: 10,
    durationKind: "fixed",
    dependsOn: [],
    resources: [],
    ...overrides,
  };
}

describe("timeline rows", () => {
  it("groups actions by step and orders rows by first action start", () => {
    const rows = buildTimelineRows([
      makeEntry({
        actionId: "vegetables",
        stepId: "vegetables",
        start: at(18, 47),
        end: at(18, 52),
      }),
      makeEntry({
        actionId: "preheat",
        stepId: "oven",
        start: at(18, 39),
        end: at(18, 59),
      }),
      makeEntry({
        actionId: "pat",
        stepId: "fish",
        start: at(18, 37),
        end: at(18, 38),
      }),
      makeEntry({
        actionId: "season",
        stepId: "vegetables",
        start: at(18, 52),
        end: at(18, 55),
      }),
    ]);

    expect(rows.map((row) => row.stepId)).toEqual([
      "fish",
      "oven",
      "vegetables",
    ]);
    expect(rows[2]?.actions.map((action) => action.actionId)).toEqual([
      "vegetables",
      "season",
    ]);
    expect(rows[2]?.start).toEqual(at(18, 47));
    expect(rows[2]?.end).toEqual(at(18, 55));
  });
});

describe("timeline window", () => {
  it("floors the first start and ceils serve plus 30 minutes to half hours", () => {
    const window = computeTimelineWindow(at(18, 37), at(19, 30));

    expect(window.start).toEqual(at(18, 30));
    expect(window.end).toEqual(at(20, 0));
    expect(window.minutes).toBe(90);
    expect(window.ticks.map((tick) => tick.getTime())).toEqual([
      at(18, 30).getTime(),
      at(19, 0).getTime(),
      at(19, 30).getTime(),
      at(20, 0).getTime(),
    ]);
  });

  it("keeps exact half-hour boundaries without rounding past them", () => {
    const window = computeTimelineWindow(at(18, 30), at(19, 0));

    expect(window.start).toEqual(at(18, 30));
    expect(window.end).toEqual(at(19, 30));
    expect(window.minutes).toBe(60);
  });

  it("places times as fractions from window start to window end", () => {
    const window = computeTimelineWindow(at(18, 37), at(19, 30));

    expect(timeFraction(at(18, 30), window)).toBe(0);
    expect(timeFraction(at(20, 0), window)).toBe(1);
    expect(timeFraction(at(19, 0), window)).toBeCloseTo(1 / 3);
  });
});

describe("timeline scales", () => {
  it("uses a fixed 4px/min mobile scale and fits tablet and desktop", () => {
    const scales = timelineScales(90);

    expect(scales.mobile.pxPerMin).toBe(4);
    expect(scales.mobile.trackWidthPx).toBe(360);
    expect(scales.mobile.overflows).toBe(true);

    expect(scales.tablet.trackWidthPx).toBeCloseTo(264);
    expect(scales.tablet.overflows).toBe(false);

    expect(scales.desktop.pxPerMin).toBeCloseTo(8);
    expect(scales.desktop.trackWidthPx).toBeCloseTo(720);
    expect(scales.desktop.overflows).toBe(false);
  });

  it("shrinks desktop scales toward the floor before overflowing", () => {
    const scales = timelineScales(200);

    expect(scales.tablet.pxPerMin).toBe(2);
    expect(scales.tablet.trackWidthPx).toBe(400);
    expect(scales.tablet.overflows).toBe(true);
    expect(scales.desktop.pxPerMin).toBeCloseTo(3.6);
    expect(scales.desktop.trackWidthPx).toBeCloseTo(720);
    expect(scales.desktop.overflows).toBe(false);
  });

  it("stops shrinking at a 2px/min floor and scrolls beyond it", () => {
    const scales = timelineScales(400);

    expect(scales.tablet.pxPerMin).toBe(2);
    expect(scales.tablet.trackWidthPx).toBe(800);
    expect(scales.tablet.overflows).toBe(true);
    expect(scales.desktop.pxPerMin).toBe(2);
    expect(scales.desktop.trackWidthPx).toBe(800);
    expect(scales.desktop.overflows).toBe(true);
  });
});

describe("now line fraction", () => {
  const plan = { start: at(18, 37), serveTime: at(19, 30) };

  it("is hidden before the plan starts", () => {
    expect(nowLineFraction(plan, at(18, 30))).toBeNull();
  });

  it("tracks the current time inside the track", () => {
    expect(nowLineFraction(plan, at(19, 0))).toBeCloseTo(1 / 3);
  });

  it("tracks past serve time and stays inside the track", () => {
    expect(nowLineFraction(plan, at(19, 45))).toBeCloseTo(5 / 6);
    expect(nowLineFraction(plan, at(20, 30))).toBe(1);
  });
});
