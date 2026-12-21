import { describe, expect, it } from "vitest";

import { generatePlan, type PlanEntry } from "./generate-plan";
import {
  RESOURCE_CAPACITY,
  RecipeSchema,
  type Recipe,
} from "../recipe/schema";
import {
  makeRecipe,
  type ActionInput,
  type ComponentInput,
} from "../../test/fixtures/recipe";

const at = (hours: number, minutes: number): Date =>
  new Date(2026, 11, 13, hours, minutes);

const now = at(12, 0);

function recipeWith(components: ComponentInput[]): Recipe {
  return recipeWithSlug("test-recipe", components);
}

function recipeWithSlug(slug: string, components: ComponentInput[]): Recipe {
  return RecipeSchema.parse(makeRecipe({ slug, components }));
}

function singleStepRecipe(actions: ActionInput[]): Recipe {
  return recipeWith([{ id: "main", steps: [{ id: "step", actions }] }]);
}

function entryFor(
  entries: PlanEntry[],
  actionId: string,
  recipeSlug = "test-recipe",
): PlanEntry {
  const entry = entries.find(
    (candidate) =>
      candidate.actionId === actionId && candidate.recipeSlug === recipeSlug,
  );

  if (entry === undefined) {
    throw new Error(`No plan entry for "${recipeSlug}/${actionId}".`);
  }

  return entry;
}

function planForRecipes(recipes: Recipe[], serveTime: Date) {
  const result = generatePlan({
    recipes,
    serveTime,
    now,
    capacities: RESOURCE_CAPACITY,
  });

  if (!result.feasible) {
    throw new Error("Expected a feasible plan.");
  }

  return result.plan;
}

function planFor(recipe: Recipe, serveTime: Date) {
  return planForRecipes([recipe], serveTime);
}

function deepFreeze<T>(value: T): T {
  if (typeof value === "object" && value !== null) {
    for (const child of Object.values(value as Record<string, unknown>)) {
      deepFreeze(child);
    }
    Object.freeze(value);
  }

  return value;
}

describe("generatePlan", () => {
  it("places a dependency chain backwards from the serve time", () => {
    const recipe = singleStepRecipe([
      { id: "chop", durationMin: 5, resources: [{ resource: "cook", units: 1 }] },
      {
        id: "simmer",
        durationMin: 10,
        dependsOn: ["chop"],
        resources: [{ resource: "burner", units: 1 }],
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
    const recipe = singleStepRecipe([
      { id: "chop", durationMin: 10, resources: [{ resource: "cook", units: 1 }] },
      { id: "stir", durationMin: 10, resources: [{ resource: "cook", units: 1 }] },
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
    const recipe = singleStepRecipe([
      { id: "bake", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
      { id: "boil", durationMin: 10, resources: [{ resource: "burner", units: 1 }] },
    ]);

    const plan = planFor(recipe, at(19, 0));

    expect(entryFor(plan.entries, "bake").start).toEqual(at(18, 50));
    expect(entryFor(plan.entries, "boil").start).toEqual(at(18, 50));
  });

  it("overlaps waiting actions that declare no resource", () => {
    const recipe = singleStepRecipe([
      { id: "marinate", durationMin: 15, resources: [] },
      { id: "rest", durationMin: 10, resources: [] },
    ]);

    const plan = planFor(recipe, at(19, 0));

    expect(entryFor(plan.entries, "marinate").start).toEqual(at(18, 45));
    expect(entryFor(plan.entries, "rest").start).toEqual(at(18, 50));
  });

  it("allows two oven actions to overlap and serializes the third", () => {
    const recipe = singleStepRecipe([
      { id: "bake-fish", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
      { id: "roast-vegetables", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
      { id: "warm-bread", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
    ]);

    const plan = planFor(recipe, at(19, 0));

    expect(entryFor(plan.entries, "bake-fish").start).toEqual(at(18, 50));
    expect(entryFor(plan.entries, "roast-vegetables").start).toEqual(at(18, 50));
    expect(entryFor(plan.entries, "warm-bread").start).toEqual(at(18, 40));
  });

  it("never overlaps a two-unit oven demand with another oven action", () => {
    const recipe = singleStepRecipe([
      { id: "bake-fish", durationMin: 10, resources: [{ resource: "oven", units: 2 }] },
      { id: "warm-bread", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
    ]);

    const plan = planFor(recipe, at(19, 0));

    expect(entryFor(plan.entries, "bake-fish").start).toEqual(at(18, 50));
    expect(entryFor(plan.entries, "warm-bread").start).toEqual(at(18, 40));
  });

  it("serializes burner actions", () => {
    const recipe = singleStepRecipe([
      { id: "sear", durationMin: 5, resources: [{ resource: "burner", units: 1 }] },
      { id: "simmer", durationMin: 5, resources: [{ resource: "burner", units: 1 }] },
    ]);

    const plan = planFor(recipe, at(19, 0));

    expect(entryFor(plan.entries, "sear").start).toEqual(at(18, 55));
    expect(entryFor(plan.entries, "simmer").start).toEqual(at(18, 50));
  });

  it("serializes two marinades on the bowl while a hands-on action overlaps", () => {
    const recipe = singleStepRecipe([
      { id: "marinate-fish", durationMin: 10, resources: [{ resource: "bowl", units: 1 }] },
      { id: "marinate-chicken", durationMin: 10, resources: [{ resource: "bowl", units: 1 }] },
      { id: "toss-salad", durationMin: 5, resources: [{ resource: "cook", units: 1 }] },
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
    const recipe = singleStepRecipe([
      { id: "tidy", durationMin: 30, resources: [{ resource: "cook", units: 1 }] },
      { id: "roast", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
      {
        id: "assemble",
        durationMin: 5,
        dependsOn: ["roast"],
        resources: [{ resource: "cook", units: 1 }],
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

  it("schedules multiple recipes through the same kitchen", () => {
    const soup = recipeWithSlug("soup", [
      {
        id: "main",
        steps: [
          {
            id: "step",
            actions: [
              { id: "simmer", durationMin: 10, resources: [{ resource: "cook", units: 1 }] },
            ],
          },
        ],
      },
    ]);
    const salad = recipeWithSlug("salad", [
      {
        id: "main",
        steps: [
          {
            id: "step",
            actions: [
              { id: "toss", durationMin: 10, resources: [{ resource: "cook", units: 1 }] },
            ],
          },
        ],
      },
    ]);

    const plan = planForRecipes([soup, salad], at(19, 0));
    const simmer = entryFor(plan.entries, "simmer", "soup");
    const toss = entryFor(plan.entries, "toss", "salad");

    expect(simmer.start).toEqual(at(18, 50));
    expect(simmer.end).toEqual(at(19, 0));
    expect(toss.end).toEqual(at(18, 50));
    expect(toss.recipeName).toBe("Test recipe");
  });

  it("resolves dependencies within their own recipe", () => {
    const first = recipeWithSlug("first", [
      {
        id: "main",
        steps: [
          {
            id: "step",
            actions: [
              { id: "prep", durationMin: 5, resources: [{ resource: "cook", units: 1 }] },
              {
                id: "cook",
                durationMin: 10,
                dependsOn: ["prep"],
                resources: [{ resource: "burner", units: 1 }],
              },
            ],
          },
        ],
      },
    ]);
    const second = recipeWithSlug("second", [
      {
        id: "main",
        steps: [
          {
            id: "step",
            actions: [
              { id: "prep", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
            ],
          },
        ],
      },
    ]);

    const plan = planForRecipes([first, second], at(19, 0));
    const firstPrep = entryFor(plan.entries, "prep", "first");
    const firstCook = entryFor(plan.entries, "cook", "first");
    const secondPrep = entryFor(plan.entries, "prep", "second");

    expect(firstCook.start).toEqual(at(18, 50));
    expect(firstCook.end).toEqual(at(19, 0));
    expect(firstPrep.end).toEqual(firstCook.start);
    expect(secondPrep.start).toEqual(at(18, 50));
  });

  it("does not mutate the recipes or capacities it is given", () => {
    const recipe = deepFreeze(
      singleStepRecipe([
        {
          id: "bake",
          durationMin: 10,
          durationKind: "estimate",
          doneWhen: "until golden",
          resources: [{ resource: "oven", units: 1 }],
        },
      ]),
    );
    const capacities = deepFreeze({ ...RESOURCE_CAPACITY });
    const snapshot = structuredClone(recipe);

    expect(() =>
      generatePlan({ recipes: [recipe], serveTime: at(19, 0), now, capacities }),
    ).not.toThrow();
    expect(recipe).toEqual(snapshot);
  });

  it("rejects a dependency cycle", () => {
    const recipe = makeRecipe({
      components: [
        {
          id: "main",
          steps: [
            {
              id: "step",
              actions: [
                { id: "first", dependsOn: ["second"] },
                { id: "second", dependsOn: ["first"] },
              ],
            },
          ],
        },
      ],
    }) as unknown as Recipe;

    expect(() =>
      generatePlan({
        recipes: [recipe],
        serveTime: at(19, 0),
        now,
        capacities: RESOURCE_CAPACITY,
      }),
    ).toThrow(/dependency cycle/);
  });

  it("produces the same plan when the current time changes but the request stays feasible", () => {
    const recipe = singleStepRecipe([
      { id: "first", durationMin: 7, resources: [{ resource: "cook", units: 1 }] },
      { id: "second", durationMin: 9, resources: [{ resource: "oven", units: 1 }] },
      { id: "third", durationMin: 4, resources: [{ resource: "bowl", units: 1 }] },
    ]);

    const firstRun = generatePlan({
      recipes: [recipe],
      serveTime: at(19, 0),
      now,
      capacities: RESOURCE_CAPACITY,
    });
    const secondRun = generatePlan({
      recipes: [recipe],
      serveTime: at(19, 0),
      now: at(12, 30),
      capacities: RESOURCE_CAPACITY,
    });

    expect(firstRun).toEqual(secondRun);
  });

  it("reports the earliest feasible serve time instead of a plan", () => {
    const recipe = singleStepRecipe([
      { id: "long", durationMin: 60, resources: [{ resource: "cook", units: 1 }] },
      {
        id: "short",
        durationMin: 30,
        dependsOn: ["long"],
        resources: [{ resource: "oven", units: 1 }],
      },
    ]);

    const result = generatePlan({
      recipes: [recipe],
      serveTime: at(12, 30),
      now: at(12, 0),
      capacities: RESOURCE_CAPACITY,
    });

    expect(result).toEqual({
      feasible: false,
      earliestServeTime: at(13, 30),
    });
  });

  it("reports the exact earliest time rather than rounding to the minute", () => {
    const recipe = singleStepRecipe([
      { id: "bake", durationMin: 10, resources: [{ resource: "oven", units: 1 }] },
    ]);

    const result = generatePlan({
      recipes: [recipe],
      serveTime: new Date(2026, 11, 13, 12, 5, 30),
      now: new Date(2026, 11, 13, 12, 0, 15),
      capacities: RESOURCE_CAPACITY,
    });

    expect(result).toEqual({
      feasible: false,
      earliestServeTime: new Date(2026, 11, 13, 12, 10, 15),
    });
  });

  it("plans exactly from now when the earliest feasible time is accepted", () => {
    const recipe = singleStepRecipe([
      { id: "long", durationMin: 60, resources: [{ resource: "cook", units: 1 }] },
      {
        id: "short",
        durationMin: 30,
        dependsOn: ["long"],
        resources: [{ resource: "oven", units: 1 }],
      },
    ]);

    const plan = planFor(recipe, at(13, 30));

    expect(plan.start).toEqual(at(12, 0));
  });

  it("exposes recipe, duration kind, criterion, resources and dependencies on each entry", () => {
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
      recipeSlug: "test-recipe",
      recipeName: "Test recipe",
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
    const recipe = singleStepRecipe([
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
    ]);

    const plan = planFor(recipe, at(19, 0));
    const bake = entryFor(plan.entries, "bake-covered");
    const check = entryFor(plan.entries, "check-fish");

    expect(check.start).toEqual(at(18, 59));
    expect(bake.end).toEqual(check.start);
    expect(bake.start).toEqual(at(18, 39));
  });

  it("rejects a demand above the kitchen capacity", () => {
    const recipe = singleStepRecipe([
      {
        id: "bake-fish",
        durationMin: 10,
        resources: [{ resource: "oven", units: 2 }],
      },
    ]);

    expect(() =>
      generatePlan({
        recipes: [recipe],
        serveTime: at(19, 0),
        now,
        capacities: { ...RESOURCE_CAPACITY, oven: 1 },
      }),
    ).toThrow(/Action "bake-fish" demands 2 units of "oven"/);
  });
});
