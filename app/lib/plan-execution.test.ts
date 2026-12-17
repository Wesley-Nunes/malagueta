import { describe, expect, it } from "vitest";

import { buildPlanExecution, actionKey } from "./plan-execution";

import type { Plan, PlanEntry } from "@/domain/plan/generate-plan";

const at = (hours: number, minutes: number, seconds = 0): Date =>
  new Date(2026, 11, 13, hours, minutes, seconds);

function makeEntry(
  overrides: Partial<PlanEntry> &
    Pick<PlanEntry, "actionId" | "actionName" | "stepId" | "stepName" | "start" | "end">,
): PlanEntry {
  return {
    recipeSlug: "test-recipe",
    recipeName: "Test recipe",
    instruction: `Do ${overrides.actionName}.`,
    componentId: "main",
    componentName: "Main",
    durationMin: Math.round(
      (overrides.end.getTime() - overrides.start.getTime()) / 60_000,
    ),
    durationKind: "fixed",
    dependsOn: [],
    resources: [],
    ...overrides,
  };
}

const REFERENCE_ENTRIES: PlanEntry[] = [
  makeEntry({
    actionId: "pat-fish-dry",
    actionName: "Pat the fish dry",
    stepId: "season-fish",
    stepName: "Prepare and Season the Fish",
    componentId: "fish",
    start: at(18, 37),
    end: at(18, 38),
    durationKind: "estimate",
    durationMin: 1,
    resources: [{ resource: "cook", units: 1 }],
    instruction: "Pat the fish steaks lightly dry using paper towels.",
    doneWhen: "The surface of the fish steaks is lightly dry.",
  }),
  makeEntry({
    actionId: "season-fish",
    actionName: "Season the fish",
    stepId: "season-fish",
    stepName: "Prepare and Season the Fish",
    componentId: "fish",
    start: at(18, 38),
    end: at(18, 40),
    durationKind: "estimate",
    durationMin: 2,
    dependsOn: ["pat-fish-dry"],
    resources: [{ resource: "cook", units: 1 }],
    instruction: "Season both sides of the fish steaks.",
    doneWhen: "Both sides are seasoned and lightly coated with olive oil.",
  }),
  makeEntry({
    actionId: "marinate-fish",
    actionName: "Marinate the fish",
    stepId: "season-fish",
    stepName: "Prepare and Season the Fish",
    componentId: "fish",
    start: at(18, 40),
    end: at(18, 55),
    durationMin: 15,
    dependsOn: ["season-fish"],
    resources: [],
    instruction: "Cover the fish and let it marinate in the refrigerator.",
  }),
  makeEntry({
    actionId: "preheat",
    actionName: "Preheat the oven",
    stepId: "preheat-oven",
    stepName: "Preheat the Oven",
    componentId: "baking",
    start: at(18, 39),
    end: at(18, 59),
    durationMin: 20,
    resources: [{ resource: "oven", units: 1 }],
    instruction: "Preheat the oven to 200 °C.",
  }),
  makeEntry({
    actionId: "arrange-vegetables",
    actionName: "Arrange the vegetables",
    stepId: "prepare-vegetables",
    stepName: "Prepare the Vegetables",
    componentId: "vegetables",
    start: at(18, 47),
    end: at(18, 52),
    durationKind: "estimate",
    durationMin: 5,
    resources: [
      { resource: "cook", units: 1 },
      { resource: "bowl", units: 1 },
    ],
    instruction: "Arrange the vegetables in the baking dish.",
    doneWhen: "All vegetables are distributed throughout the baking dish.",
  }),
  makeEntry({
    actionId: "season-vegetables",
    actionName: "Season the vegetables",
    stepId: "prepare-vegetables",
    stepName: "Prepare the Vegetables",
    componentId: "vegetables",
    start: at(18, 52),
    end: at(18, 55),
    durationKind: "estimate",
    durationMin: 3,
    dependsOn: ["arrange-vegetables"],
    resources: [
      { resource: "cook", units: 1 },
      { resource: "bowl", units: 1 },
    ],
    instruction: "Season the vegetables.",
    doneWhen: "The vegetables are evenly coated with the seasonings.",
  }),
  makeEntry({
    actionId: "place-fish",
    actionName: "Arrange the fish over the vegetables",
    stepId: "assemble-dish",
    stepName: "Assemble the Dish",
    componentId: "baking",
    start: at(18, 55),
    end: at(18, 57),
    durationKind: "estimate",
    durationMin: 2,
    dependsOn: ["marinate-fish", "season-vegetables"],
    resources: [{ resource: "cook", units: 1 }],
    instruction: "Place the fish over the vegetables.",
    doneWhen: "All fish steaks are evenly distributed over the vegetables.",
  }),
  makeEntry({
    actionId: "finish-assembly",
    actionName: "Finish assembling the dish",
    stepId: "assemble-dish",
    stepName: "Assemble the Dish",
    componentId: "baking",
    start: at(18, 57),
    end: at(18, 59),
    durationKind: "estimate",
    durationMin: 2,
    dependsOn: ["place-fish"],
    resources: [{ resource: "cook", units: 1 }],
    instruction: "Finish assembling the dish.",
    doneWhen: "The dish is covered with aluminum foil and ready for baking.",
  }),
  makeEntry({
    actionId: "bake-covered",
    actionName: "Bake covered",
    stepId: "bake-fish",
    stepName: "Bake the Fish",
    componentId: "baking",
    start: at(18, 59),
    end: at(19, 19),
    durationKind: "estimate",
    durationMin: 20,
    dependsOn: ["preheat", "finish-assembly"],
    resources: [{ resource: "oven", units: 1 }],
    instruction: "Bake the dish covered.",
    doneWhen: "The initial baking period is complete.",
  }),
  makeEntry({
    actionId: "check-fish",
    actionName: "Check the fish",
    stepId: "bake-fish",
    stepName: "Bake the Fish",
    componentId: "baking",
    start: at(19, 19),
    end: at(19, 20),
    durationKind: "estimate",
    durationMin: 1,
    dependsOn: ["bake-covered"],
    resources: [{ resource: "cook", units: 1 }],
    instruction: "Check the fish.",
    doneWhen: "The fish flakes easily with a fork.",
  }),
  makeEntry({
    actionId: "finish-baking",
    actionName: "Finish baking if necessary",
    stepId: "bake-fish",
    stepName: "Bake the Fish",
    componentId: "baking",
    start: at(19, 20),
    end: at(19, 30),
    durationKind: "estimate",
    durationMin: 10,
    dependsOn: ["check-fish"],
    resources: [{ resource: "oven", units: 1 }],
    instruction: "Finish baking if necessary.",
    doneWhen: "The fish is opaque and reaches 63 °C.",
  }),
];

const REFERENCE_PLAN: Plan = {
  start: at(18, 37),
  serveTime: at(19, 30),
  entries: REFERENCE_ENTRIES,
};

function completed(...actionIds: string[]): ReadonlySet<string> {
  return new Set(actionIds.map((id) => `test-recipe:${id}`));
}

const ALL_ACTIONS = REFERENCE_ENTRIES.map((entry) => entry.actionId);

describe("now panel waiting state", () => {
  it("shows the next action, countdown, and next three scheduled actions", () => {
    const view = buildPlanExecution(REFERENCE_PLAN, at(18, 30), new Set());

    expect(view.statusState).toBe("beforeStart");
    expect(view.compact).toMatchObject({
      state: "waiting",
      eyebrow: "NEXT AT 18:37",
      timer: "in 7 min",
      title: "Pat the fish dry",
      actionLabel: "Open",
      criterion: null,
    });
    expect(view.full).toMatchObject({
      state: "waiting",
      eyebrow: "NEXT",
      timer: null,
      title: "Pat the fish dry",
      meta: "Hands-on · About 1 min",
      instruction: null,
    });
    expect(view.full.upcoming).toEqual([
      { key: "test-recipe:season-fish", clockTime: "18:38", name: "Season the fish", duration: "About 2 min" },
      { key: "test-recipe:preheat", clockTime: "18:39", name: "Preheat the oven", duration: "20 min" },
      { key: "test-recipe:marinate-fish", clockTime: "18:40", name: "Marinate the fish", duration: "15 min" },
    ]);
    expect(view.steps.every((step) => !step.active)).toBe(true);
    expect(view.steps[0]?.actions[0]?.blocked).toBe(false);
    expect(
      view.steps[4]?.actions.every((action) => action.blocked),
    ).toBe(true);
    expect(view.steps.map((step) => step.meta)).toEqual([
      "3 actions · 18 min",
      "1 action · 20 min",
      "2 actions · 8 min",
      "2 actions · 4 min",
      "3 actions · 31 min",
    ]);
  });

  it("blocks actions until earlier actions in the same step and dependencies are checked", () => {
    const view = buildPlanExecution(REFERENCE_PLAN, at(18, 37), new Set());

    expect(
      view.steps[0]?.actions.map((action) => action.blocked),
    ).toEqual([false, true, true]);
    expect(
      view.steps[4]?.actions.map((action) => action.blocked),
    ).toEqual([true, true, true]);

    const afterPat = buildPlanExecution(
      REFERENCE_PLAN,
      at(18, 37),
      completed("pat-fish-dry"),
    );

    expect(
      afterPat.steps[0]?.actions.map((action) => action.blocked),
    ).toEqual([false, false, true]);
  });

  it("requires same-step actions to be checked in authored order", () => {
    const plan: Plan = {
      start: at(18, 0),
      serveTime: at(18, 20),
      entries: [
        makeEntry({
          actionId: "first",
          actionName: "First",
          stepId: "same-step",
          stepName: "Same step",
          start: at(18, 0),
          end: at(18, 5),
        }),
        makeEntry({
          actionId: "second",
          actionName: "Second",
          stepId: "same-step",
          stepName: "Same step",
          start: at(18, 5),
          end: at(18, 10),
        }),
      ],
    };

    const beforeFirst = buildPlanExecution(plan, at(18, 0), new Set());

    expect(
      beforeFirst.steps[0]?.actions.map((action) => ({
        key: action.key,
        blocked: action.blocked,
      })),
    ).toEqual([
      { key: "test-recipe:first", blocked: false },
      { key: "test-recipe:second", blocked: true },
    ]);

    const afterFirst = buildPlanExecution(
      plan,
      at(18, 0),
      new Set(["test-recipe:first"]),
    );

    expect(afterFirst.steps[0]?.actions[1]?.blocked).toBe(false);
  });

  it("keeps the waiting countdown in whole minutes until the plan starts", () => {
    const view = buildPlanExecution(REFERENCE_PLAN, at(18, 36, 30), new Set());

    expect(view.compact.timer).toBe("in 0 min");
    expect(view.statusState).toBe("beforeStart");
  });
});

describe("now panel active state", () => {
  it("shows the countdown, criterion, and active step progress at 18:49", () => {
    const now = at(18, 49);
    // At 18:49, Arrange the vegetables ends first among started actions.
    const viewAtStartOfArrange = buildPlanExecution(
      REFERENCE_PLAN,
      now,
      completed("pat-fish-dry", "season-fish"),
    );

    expect(viewAtStartOfArrange.statusState).toBe("inProgress");
    expect(viewAtStartOfArrange.compact).toMatchObject({
      state: "active",
      eyebrow: "NOW",
      timer: "3:00",
      title: "Arrange the vegetables",
      actionLabel: "Open",
      criterion: "All vegetables are distributed throughout the baking dish.",
    });
    expect(viewAtStartOfArrange.full).toMatchObject({
      state: "active",
      eyebrow: "NOW",
      timer: "3:00",
      title: "Arrange the vegetables",
      meta: "About 3 min left · Hands-on + Bowl",
      instruction: "All vegetables are distributed throughout the baking dish.",
    });
    expect(viewAtStartOfArrange.full.upcoming).toEqual([
      { key: "test-recipe:season-vegetables", clockTime: "18:52", name: "Season the vegetables", duration: "About 3 min" },
      { key: "test-recipe:place-fish", clockTime: "18:55", name: "Arrange the fish over the vegetables", duration: "About 2 min" },
      { key: "test-recipe:finish-assembly", clockTime: "18:57", name: "Finish assembling the dish", duration: "About 2 min" },
    ]);

    expect(viewAtStartOfArrange.steps.map((step) => ({ name: step.name, meta: step.meta }))).toEqual([
      { name: "Prepare and Season the Fish", meta: "2 of 3 done · 6 min left" },
      { name: "Preheat the Oven", meta: "0 of 1 done · 10 min left" },
      { name: "Prepare the Vegetables", meta: "0 of 2 done · About 6 min left" },
      { name: "Assemble the Dish", meta: "2 actions · 4 min" },
      { name: "Bake the Fish", meta: "3 actions · 31 min" },
    ]);
    const activeStep = viewAtStartOfArrange.steps[2];
    expect(activeStep?.active).toBe(true);
    expect(activeStep?.actions.map((action) => ({ name: action.entry.actionName, state: action.state, meta: action.meta, criterion: action.criterion }))).toEqual([
      {
        name: "Arrange the vegetables",
        state: "active",
        meta: "Now · About 3 min left",
        criterion: "All vegetables are distributed throughout the baking dish.",
      },
      {
        name: "Season the vegetables",
        state: "upcoming",
        meta: "Hands-on + Bowl · About 3 min",
        criterion: "The vegetables are evenly coated with the seasonings.",
      },
    ]);
    expect(viewAtStartOfArrange.steps.filter((step) => step.active).map((step) => step.name)).toEqual([
      "Prepare the Vegetables",
    ]);
  });

  it("counts the active estimated action down in M:SS", () => {
    const view = buildPlanExecution(
      REFERENCE_PLAN,
      at(18, 49, 30),
      completed("pat-fish-dry", "season-fish"),
    );

    expect(view.compact.timer).toBe("2:30");
    expect(view.full.timer).toBe("2:30");
  });
});

describe("now panel check doneness state", () => {
  it("keeps dependents waiting until the check-doneness action is checked", () => {
    const beforeCheck = buildPlanExecution(
      REFERENCE_PLAN,
      at(18, 56),
      completed(
        "pat-fish-dry",
        "season-fish",
        "marinate-fish",
        "arrange-vegetables",
      ),
    );

    expect(beforeCheck.promotedKey).toBe("test-recipe:season-vegetables");
    expect(beforeCheck.steps[2]?.actions[1]).toMatchObject({
      state: "checkDoneness",
      meta: "Check doneness",
    });
    expect(beforeCheck.steps[3]).toMatchObject({
      active: false,
      meta: "2 actions · 4 min",
    });
    expect(beforeCheck.steps[3]?.actions[0]?.blocked).toBe(true);

    const afterCheck = buildPlanExecution(
      REFERENCE_PLAN,
      at(18, 56),
      completed(
        "pat-fish-dry",
        "season-fish",
        "marinate-fish",
        "arrange-vegetables",
        "season-vegetables",
      ),
    );

    expect(afterCheck.promotedKey).toBe("test-recipe:place-fish");
    expect(afterCheck.steps[3]?.active).toBe(true);
    expect(afterCheck.steps[3]?.actions[0]?.blocked).toBe(false);
  });

  it("promotes the estimated action past its planned end without overdue copy", () => {
    const view = buildPlanExecution(
      REFERENCE_PLAN,
      at(18, 56),
      completed("pat-fish-dry", "season-fish", "marinate-fish"),
    );

    expect(view.statusState).toBe("inProgress");
    expect(view.behindSchedule).toBe(false);
    expect(view.compact).toMatchObject({
      state: "checkDoneness",
      eyebrow: "CHECK DONENESS",
      timer: null,
      title: "Arrange the vegetables",
      actionLabel: "Open",
      criterion: "All vegetables are distributed throughout the baking dish.",
    });
    expect(view.full).toMatchObject({
      state: "checkDoneness",
      eyebrow: "CHECK DONENESS",
      timer: null,
      title: "Arrange the vegetables",
      meta: "Check doneness · Hands-on + Bowl",
      instruction: "All vegetables are distributed throughout the baking dish.",
    });
    expect(view.full.upcoming.map((item) => item.name)).toEqual([
      "Season the vegetables",
      "Arrange the fish over the vegetables",
      "Finish assembling the dish",
    ]);
    expect(view.steps[1]?.meta).toBe("0 of 1 done · 3 min left");
    expect(view.steps[2]).toMatchObject({
      meta: "0 of 2 done · Check doneness",
      active: true,
    });
    expect(view.steps[2]?.actions[0]).toMatchObject({
      state: "checkDoneness",
      meta: "Check doneness",
      criterion: "All vegetables are distributed throughout the baking dish.",
    });
  });
});

describe("now panel overdue and behind schedule", () => {
  const done = completed(
    "pat-fish-dry",
    "season-fish",
    "marinate-fish",
    "arrange-vegetables",
    "season-vegetables",
    "place-fish",
    "finish-assembly",
  );

  it("shows OVERDUE copy, overtime, and the fixed action instruction at 19:01", () => {
    const view = buildPlanExecution(REFERENCE_PLAN, at(19, 1), done);

    expect(view.statusState).toBe("behindSchedule");
    expect(view.behindSchedule).toBe(true);
    expect(view.compact).toMatchObject({
      state: "overdue",
      eyebrow: "OVERDUE BY 2 MIN",
      timer: "+2:00",
      title: "Preheat the oven",
      actionLabel: "Open",
      criterion: null,
    });
    expect(view.full).toMatchObject({
      state: "overdue",
      eyebrow: "OVERDUE",
      timer: "+2:00",
      title: "Preheat the oven",
      meta: "Overdue by 2 min · Oven",
      instruction: "Preheat the oven to 200 °C.",
    });
    expect(view.full.upcoming.map((item) => ({ clock: item.clockTime, name: item.name, duration: item.duration }))).toEqual([
      { clock: "18:59", name: "Bake covered", duration: "About 20 min" },
      { clock: "19:19", name: "Check the fish", duration: "About 1 min" },
      { clock: "19:20", name: "Finish baking if necessary", duration: "About 10 min" },
    ]);
    expect(view.steps[1]).toMatchObject({
      meta: "0 of 1 done · 2 min overdue",
      metaTone: "urgent",
      active: true,
    });
    expect(view.steps[1]?.actions[0]).toMatchObject({
      state: "overdue",
      meta: "Overdue · 2 min",
    });
    expect(view.steps[0]?.meta).toBe("Done · 18 min");
    expect(view.steps[2]?.meta).toBe("Done · 8 min");
    expect(view.steps[3]?.meta).toBe("Done · 4 min");
    expect(view.steps[4]?.meta).toBe("3 actions · 31 min");
  });

  it("shows seconds of overtime and keeps the overdue meta in whole minutes", () => {
    const view = buildPlanExecution(REFERENCE_PLAN, at(19, 1, 30), done);

    expect(view.compact.timer).toBe("+2:30");
    expect(view.full.meta).toBe("Overdue by 2 min · Oven");
  });
});

describe("now panel complete state", () => {
  it("shows the completion summary and done steps", () => {
    const view = buildPlanExecution(
      REFERENCE_PLAN,
      at(19, 30),
      completed(...ALL_ACTIONS),
    );

    expect(view.statusState).toBe("complete");
    expect(view.behindSchedule).toBe(false);
    expect(view.promotedKey).toBeNull();
    expect(view.compact).toMatchObject({
      state: "complete",
      eyebrow: "COMPLETE",
      timer: "19:30",
      title: "Meal complete",
      actionLabel: "View meal",
      criterion: null,
    });
    expect(view.full).toMatchObject({
      state: "complete",
      eyebrow: "SUMMARY",
      timer: null,
      title: "Meal complete",
      meta: "Served at 19:30 · 3 components · 5 steps",
      note: "All actions are done. The timeline and steps stay available below.",
    });
    expect(view.full.upcoming).toEqual([]);
    expect(view.steps.every((step) => step.complete && !step.active)).toBe(true);
    expect(view.steps.map((step) => step.meta)).toEqual([
      "Done · 18 min",
      "Done · 20 min",
      "Done · 8 min",
      "Done · 4 min",
      "Done · 31 min",
    ]);
  });
});

describe("plan details and action rows", () => {
  it("formats the plan detail rows", () => {
    const view = buildPlanExecution(REFERENCE_PLAN, at(18, 30), new Set());

    expect(view.details).toEqual([
      { label: "Starts", value: "18:37" },
      { label: "Serve", value: "19:30" },
      { label: "Duration", value: "53 min" },
      { label: "Resources", value: "3" },
    ]);
  });

  it("uses Waiting and plain or approximate duration words in action rows", () => {
    const view = buildPlanExecution(REFERENCE_PLAN, at(18, 30), new Set());
    const fish = view.steps[0];
    const vegetables = view.steps[2];

    expect(fish?.actions.map((action) => action.meta)).toEqual([
      "Hands-on · About 1 min",
      "Hands-on · About 2 min",
      "Waiting · 15 min",
    ]);
    expect(vegetables?.actions.map((action) => action.meta)).toEqual([
      "Hands-on + Bowl · About 5 min",
      "Hands-on + Bowl · About 3 min",
    ]);
  });

  it("shows Done and hides the criterion for checked estimated actions", () => {
    const view = buildPlanExecution(
      REFERENCE_PLAN,
      at(18, 49),
      completed("pat-fish-dry", "season-fish"),
    );
    const fish = view.steps[0];

    expect(fish?.actions[0]).toMatchObject({
      state: "checked",
      meta: "Done · About 1 min",
      criterion: null,
    });
    expect(fish?.actions[2]).toMatchObject({
      state: "active",
      meta: "Now · 6 min left",
      criterion: null,
    });
    expect(actionKey(REFERENCE_ENTRIES[0] as PlanEntry)).toBe(
      "test-recipe:pat-fish-dry",
    );
  });

  it("derives partial step progress from checked actions", () => {
    const view = buildPlanExecution(
      REFERENCE_PLAN,
      at(18, 30),
      completed("pat-fish-dry", "season-fish"),
    );

    expect(view.steps[0]).toMatchObject({
      meta: "2 of 3 done",
      complete: false,
      active: false,
    });
  });

  it("never checks actions automatically as time passes", () => {
    const view = buildPlanExecution(REFERENCE_PLAN, at(19, 31), new Set());

    expect(view.statusState).not.toBe("complete");
    expect(view.promotedKey).toBe("test-recipe:pat-fish-dry");
    expect(
      view.steps.flatMap((step) =>
        step.actions.filter((action) => action.state === "checked"),
      ),
    ).toEqual([]);
  });

  it("keeps several actions running at once while promoting the earliest ending", () => {
    const view = buildPlanExecution(REFERENCE_PLAN, at(18, 56), new Set());

    expect(view.statusState).toBe("inProgress");
    expect(view.promotedKey).toBe("test-recipe:pat-fish-dry");
    expect(view.steps[0]?.actions[0]).toMatchObject({
      state: "checkDoneness",
    });
    expect(view.steps[1]?.actions[0]).toMatchObject({ state: "active" });
    expect(view.steps[2]?.actions[0]).toMatchObject({
      state: "checkDoneness",
    });
    expect(view.steps[2]?.actions[1]).toMatchObject({ state: "upcoming" });
  });
});
