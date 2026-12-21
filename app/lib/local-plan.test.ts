import { afterEach, describe, expect, it } from "vitest";

import { buildLocalPlan } from "./local-plan";
import { formatClockTime } from "./serve-time";

import { RecipeSchema } from "../../domain/recipe/schema";
import { makeRecipe } from "../../test/fixtures/recipe";

const ORIGINAL_TZ = process.env.TZ;

const recipe = RecipeSchema.parse(
  makeRecipe({
    components: [
      {
        id: "main",
        steps: [
          {
            id: "cook",
            actions: [
              {
                id: "cook",
                durationMin: 30,
                resources: [{ resource: "cook", units: 1 }],
              },
            ],
          },
        ],
      },
    ],
  }),
);

function setTimeZone(timeZone: string | undefined): void {
  if (timeZone === undefined) {
    delete process.env.TZ;
  } else {
    process.env.TZ = timeZone;
  }
}

function feasiblePlan(now: Date, serveTime: string) {
  const result = buildLocalPlan(recipe, serveTime, now);

  if (result === null || !result.feasible) {
    throw new Error("Expected a feasible plan.");
  }

  return result.plan;
}

afterEach(() => {
  setTimeZone(ORIGINAL_TZ);
});

describe("buildLocalPlan", () => {
  it("places the plan on the runtime's local wall clock in every time zone", () => {
    const cases = [
      {
        timeZone: "America/Sao_Paulo",
        offsetMinutes: 180,
        serveUtc: "2026-12-13T22:00:00.000Z",
      },
      {
        timeZone: "UTC",
        offsetMinutes: 0,
        serveUtc: "2026-12-13T19:00:00.000Z",
      },
      {
        timeZone: "Asia/Kathmandu",
        offsetMinutes: -345,
        serveUtc: "2026-12-13T13:15:00.000Z",
      },
      {
        timeZone: "Pacific/Chatham",
        offsetMinutes: -825,
        serveUtc: "2026-12-13T05:15:00.000Z",
      },
    ];

    for (const testCase of cases) {
      setTimeZone(testCase.timeZone);
      const now = new Date(2026, 11, 13, 18, 0, 0);
      const plan = feasiblePlan(now, "19:00");
      const serveTime = plan.serveTime;

      expect(serveTime.getTimezoneOffset(), testCase.timeZone).toBe(
        testCase.offsetMinutes,
      );
      expect(serveTime.toISOString(), testCase.timeZone).toBe(
        testCase.serveUtc,
      );
      expect(formatClockTime(serveTime), testCase.timeZone).toBe("19:00");
      expect(formatClockTime(plan.start), testCase.timeZone).toBe("18:30");
    }
  });

  it("keeps the selected wall-clock time across a DST transition", () => {
    setTimeZone("America/New_York");
    const now = new Date(2026, 2, 7, 20, 0, 0);
    const plan = feasiblePlan(now, "19:00");

    expect(plan.serveTime.toISOString()).toBe("2026-03-08T23:00:00.000Z");
    expect(formatClockTime(plan.serveTime)).toBe("19:00");
    expect(formatClockTime(plan.start)).toBe("18:30");

    const fallNow = new Date(2026, 9, 31, 20, 0, 0);
    const fallPlan = feasiblePlan(fallNow, "19:00");

    expect(fallPlan.serveTime.toISOString()).toBe("2026-11-02T00:00:00.000Z");
    expect(formatClockTime(fallPlan.serveTime)).toBe("19:00");
  });

  it("reports an infeasible serve time in the local clock", () => {
    setTimeZone("Asia/Tokyo");
    const now = new Date(2026, 11, 13, 18, 15, 0);
    const result = buildLocalPlan(recipe, "18:30", now);

    expect(result).toEqual({
      feasible: false,
      earliestServeTime: new Date(2026, 11, 13, 18, 45, 0),
    });
  });

  it("rolls a serve time after midnight onto the next local day", () => {
    setTimeZone("Asia/Tokyo");
    const now = new Date(2026, 11, 13, 23, 0, 0);
    const plan = feasiblePlan(now, "00:10");

    expect(plan.serveTime).toEqual(new Date(2026, 11, 14, 0, 10, 0));
    expect(plan.start).toEqual(new Date(2026, 11, 13, 23, 40, 0));
  });
});
