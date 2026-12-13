import { describe, expect, it } from "vitest";
import { generatePlan, type PlanEntry } from "./generate-plan";
import {
  RESOURCE_CAPACITY,
  RecipeSchema,
  type Recipe,
} from "../recipe/schema";
import { makeRecipe, type ComponentInput } from "../../test/fixtures/recipe";

const at = (hours: number, minutes: number): Date =>
  new Date(2026, 11, 13, hours, minutes);

const now = at(12, 0);

function recipeWith(components: ComponentInput[]): Recipe {
  return RecipeSchema.parse(makeRecipe({ components }));
}

function entryFor(entries: PlanEntry[], actionId: string): PlanEntry {
  const entry = entries.find((candidate) => candidate.actionId === actionId);

  if (entry === undefined) {
    throw new Error(`No plan entry for "${actionId}".`);
  }

  return entry;
}

function planFor(recipe: Recipe, serveTime: Date) {
  const result = generatePlan({ recipe, serveTime, now });

  if (!result.feasible) {
    throw new Error("Expected a feasible plan.");
  }

  return result.plan;
}

describe("generatePlan", () => {
  it("places a dependency chain backwards from the serve time", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "cook",
            actions: [
              { id: "chop", durationMin: 5, resources: [{ resource: "cook", units: 1 }] },
              {
                id: "simmer",
                durationMin: 10,
                dependsOn: ["chop"],
                resources: [{ resource: "burner", units: 1 }],
              },
            ],
          },
        ],
      },
    ]);

    const plan = planFor(recipe, at(19, 0));

    expect(entryFor(plan.entries, "simmer").start).toEqual(at(18, 50));
    expect(entryFor(plan.entries, "simmer").end).toEqual(at(19, 0));
    expect(entryFor(plan.entries, "chop").start).toEqual(at(18, 45));
    expect(entryFor(plan.entries, "chop").end).toEqual(at(18, 50));
    expect(plan.start).toEqual(at(18, 45));
    expect(plan.serveTime).toEqual(at(19, 0));
  });

  it("serializes hands-on actions on the cook", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "prep",
            actions: [
              { id: "chop", durationMin: 10, resources: [{ resource: "cook", units: 1 }] },
              { id: "stir", durationMin: 10, resources: [{ resource: "cook", units: 1 }] },
            ],
          },
        ],
      },
    ]);

    const plan = planFor(recipe, at(19, 0));
    const chop = entryFor(plan.entries, "chop");
    const stir = entryFor(plan.entries, "stir");

    expect(chop.start).toEqual(at(18, 50));
    expect(chop.end).toEqual(at(19, 0));
    expect(stir.start).toEqual(at(18, 40));
    expect(stir.end).toEqual(at(18, 50));
    expect(stir.end.getTime()).toBeLessThanOrEqual(chop.start.getTime());
  });

  it("overlaps actions that use different resources", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "cook",
            actions: [
              { id: "bake", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
              { id: "boil", durationMin: 10, resources: [{ resource: "burner", units: 1 }] },
            ],
          },
        ],
      },
    ]);

    const plan = planFor(recipe, at(19, 0));

    expect(entryFor(plan.entries, "bake").start).toEqual(at(18, 50));
    expect(entryFor(plan.entries, "boil").start).toEqual(at(18, 50));
  });

  it("overlaps waiting actions that declare no resource", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "wait",
            actions: [
              { id: "marinate", durationMin: 15, resources: [] },
              { id: "rest", durationMin: 10, resources: [] },
            ],
          },
        ],
      },
    ]);

    const plan = planFor(recipe, at(19, 0));

    expect(entryFor(plan.entries, "marinate").start).toEqual(at(18, 45));
    expect(entryFor(plan.entries, "rest").start).toEqual(at(18, 50));
  });

  it("allows two oven actions to overlap and serializes the third", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "bake",
            actions: [
              { id: "bake-fish", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
              { id: "roast-vegetables", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
              { id: "warm-bread", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
            ],
          },
        ],
      },
    ]);

    const plan = planFor(recipe, at(19, 0));

    expect(entryFor(plan.entries, "bake-fish").start).toEqual(at(18, 50));
    expect(entryFor(plan.entries, "roast-vegetables").start).toEqual(at(18, 50));
    expect(entryFor(plan.entries, "warm-bread").start).toEqual(at(18, 40));
  });

  it("never overlaps a two-unit oven demand with another oven action", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "bake",
            actions: [
              { id: "bake-fish", durationMin: 10, resources: [{ resource: "oven", units: 2 }] },
              { id: "warm-bread", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
            ],
          },
        ],
      },
    ]);

    const plan = planFor(recipe, at(19, 0));

    expect(entryFor(plan.entries, "bake-fish").start).toEqual(at(18, 50));
    expect(entryFor(plan.entries, "warm-bread").start).toEqual(at(18, 40));
  });

  it("serializes burner actions", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "cook",
            actions: [
              { id: "sear", durationMin: 5, resources: [{ resource: "burner", units: 1 }] },
              { id: "simmer", durationMin: 5, resources: [{ resource: "burner", units: 1 }] },
            ],
          },
        ],
      },
    ]);

    const plan = planFor(recipe, at(19, 0));

    expect(entryFor(plan.entries, "sear").start).toEqual(at(18, 55));
    expect(entryFor(plan.entries, "simmer").start).toEqual(at(18, 50));
  });

  it("serializes two marinades on the bowl while a hands-on action overlaps", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "marinate",
            actions: [
              { id: "marinate-fish", durationMin: 10, resources: [{ resource: "bowl", units: 1 }] },
              { id: "marinate-chicken", durationMin: 10, resources: [{ resource: "bowl", units: 1 }] },
              { id: "toss-salad", durationMin: 5, resources: [{ resource: "cook", units: 1 }] },
            ],
          },
        ],
      },
    ]);

    const plan = planFor(recipe, at(19, 0));
    const fish = entryFor(plan.entries, "marinate-fish");
    const chicken = entryFor(plan.entries, "marinate-chicken");
    const salad = entryFor(plan.entries, "toss-salad");

    expect(fish.start).toEqual(at(18, 50));
    expect(chicken.start).toEqual(at(18, 40));
    expect(salad.start).toEqual(at(18, 55));
    expect(salad.start.getTime()).toBeLessThan(fish.end.getTime());
    expect(salad.end.getTime()).toBeLessThanOrEqual(fish.end.getTime());
  });

  it("keeps a dependency before its dependent even when the resource is packed", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "work",
            actions: [
              { id: "tidy", durationMin: 30, resources: [{ resource: "cook", units: 1 }] },
              { id: "roast", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
              {
                id: "assemble",
                durationMin: 5,
                dependsOn: ["roast"],
                resources: [{ resource: "cook", units: 1 }],
              },
            ],
          },
        ],
      },
    ]);

    const plan = planFor(recipe, at(19, 0));
    const tidy = entryFor(plan.entries, "tidy");
    const roast = entryFor(plan.entries, "roast");
    const assemble = entryFor(plan.entries, "assemble");

    expect(roast.end.getTime()).toBeLessThanOrEqual(assemble.start.getTime());
    expect(
      assemble.end.getTime() <= tidy.start.getTime() ||
        assemble.start.getTime() >= tidy.end.getTime(),
    ).toBe(true);
  });

  it("produces the same plan for the same recipe and serve time", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "work",
            actions: [
              { id: "first", durationMin: 7, resources: [{ resource: "cook", units: 1 }] },
              { id: "second", durationMin: 9, resources: [{ resource: "oven", units: 1 }] },
              { id: "third", durationMin: 4, resources: [{ resource: "bowl", units: 1 }] },
            ],
          },
        ],
      },
    ]);

    const firstRun = generatePlan({ recipe, serveTime: at(19, 0), now });
    const secondRun = generatePlan({ recipe, serveTime: at(19, 0), now: at(12, 30) });

    expect(firstRun).toEqual(secondRun);
  });

  it("reports the earliest feasible serve time instead of a plan", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "work",
            actions: [
              { id: "long", durationMin: 60, resources: [{ resource: "cook", units: 1 }] },
              {
                id: "short",
                durationMin: 30,
                dependsOn: ["long"],
                resources: [{ resource: "oven", units: 1 }],
              },
            ],
          },
        ],
      },
    ]);

    const result = generatePlan({
      recipe,
      serveTime: at(12, 30),
      now: at(12, 0),
    });

    expect(result).toEqual({
      feasible: false,
      earliestServeTime: at(13, 30),
    });
  });

  it("plans exactly from now when the earliest feasible time is accepted", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "work",
            actions: [
              { id: "long", durationMin: 60, resources: [{ resource: "cook", units: 1 }] },
              {
                id: "short",
                durationMin: 30,
                dependsOn: ["long"],
                resources: [{ resource: "oven", units: 1 }],
              },
            ],
          },
        ],
      },
    ]);

    const plan = planFor(recipe, at(13, 30));

    expect(plan.start).toEqual(at(12, 0));
  });

  it("exposes duration kind, criterion, resources and dependencies on each entry", () => {
    const recipe = recipeWith([
      {
        id: "baking",
        steps: [
          {
            id: "bake",
            actions: [
              { id: "preheat", durationMin: 20, resources: [{ resource: "oven", units: 1 }] },
              {
                id: "bake-covered",
                durationMin: 20,
                durationKind: "estimate",
                doneWhen: "until the fish flakes",
                dependsOn: ["preheat"],
                resources: [{ resource: "oven", units: 1 }],
              },
            ],
          },
        ],
      },
    ]);

    const plan = planFor(recipe, at(19, 0));
    const bake = entryFor(plan.entries, "bake-covered");
    const preheat = entryFor(plan.entries, "preheat");

    expect(bake).toMatchObject({
      actionName: "Action bake-covered",
      instruction: "Do bake-covered.",
      componentId: "baking",
      componentName: "Component",
      stepId: "bake",
      stepName: "Step",
      durationMin: 20,
      durationKind: "estimate",
      doneWhen: "until the fish flakes",
      dependsOn: ["preheat"],
      resources: [{ resource: "oven", units: 1 }],
    });
    expect(preheat.durationKind).toBe("fixed");
    expect(preheat.doneWhen).toBeUndefined();
  });

  it("holds dependents until an estimated action reaches its planned end", () => {
    const recipe = recipeWith([
      {
        id: "baking",
        steps: [
          {
            id: "bake",
            actions: [
              {
                id: "bake-covered",
                durationMin: 20,
                durationKind: "estimate",
                doneWhen: "until the fish flakes",
                resources: [{ resource: "oven", units: 1 }],
              },
              {
                id: "check-fish",
                durationMin: 1,
                dependsOn: ["bake-covered"],
                resources: [{ resource: "cook", units: 1 }],
              },
            ],
          },
        ],
      },
    ]);

    const plan = planFor(recipe, at(19, 0));
    const bake = entryFor(plan.entries, "bake-covered");
    const check = entryFor(plan.entries, "check-fish");

    expect(check.start).toEqual(at(18, 59));
    expect(bake.end).toEqual(check.start);
    expect(bake.start).toEqual(at(18, 39));
  });

  it("rejects a demand above the kitchen capacity", () => {
    const recipe = recipeWith([
      {
        id: "main",
        steps: [
          {
            id: "bake",
            actions: [
              {
                id: "bake-fish",
                durationMin: 10,
                resources: [{ resource: "oven", units: 2 }],
              },
            ],
          },
        ],
      },
    ]);

    expect(() =>
      generatePlan({
        recipe,
        serveTime: at(19, 0),
        now,
        capacities: { ...RESOURCE_CAPACITY, oven: 1 },
      }),
    ).toThrow(/Action "bake-fish" demands 2 units of "oven"/);
  });
});
