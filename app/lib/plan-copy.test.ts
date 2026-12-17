import { describe, expect, it } from "vitest";

import { timelineBarLabel } from "./plan-copy";

import type { PlanEntry } from "@/domain/plan/generate-plan";

const at = (hours: number, minutes: number): Date =>
  new Date(2026, 11, 13, hours, minutes);

function makeEntry(overrides: Partial<PlanEntry> = {}): PlanEntry {
  return {
    recipeSlug: "test-recipe",
    recipeName: "Test recipe",
    actionId: "action",
    actionName: "Prepare the fish",
    instruction: "Prepare it.",
    componentId: "main",
    componentName: "Main",
    stepId: "step",
    stepName: "Step",
    start: at(18, 39),
    end: at(18, 59),
    durationMin: 20,
    durationKind: "fixed",
    dependsOn: [],
    resources: [{ resource: "oven", units: 1 }],
    ...overrides,
  };
}

describe("timeline bar accessible name", () => {
  it("uses the action name, range, resource word, and state", () => {
    expect(timelineBarLabel(makeEntry(), "upcoming")).toBe(
      "Prepare the fish, 18:39–18:59, Oven, Upcoming",
    );
  });

  it("prefixes About to the time range for an estimated action", () => {
    const entry = makeEntry({
      actionName: "Bake covered",
      start: at(18, 59),
      end: at(19, 19),
      durationKind: "estimate",
      resources: [
        { resource: "oven", units: 1 },
        { resource: "cook", units: 1 },
      ],
    });

    expect(timelineBarLabel(entry, "active")).toBe(
      "Bake covered, About 18:59–19:19, Hands-on + Oven, Active",
    );
  });

  it("reads Waiting when the action uses no resource", () => {
    expect(timelineBarLabel(makeEntry({ resources: [] }), "overdue")).toBe(
      "Prepare the fish, 18:39–18:59, Waiting, Overdue",
    );
  });
});
