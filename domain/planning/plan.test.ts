import { describe, expect, it } from "vitest";
import type { Meal } from "../meal";
import {
  RecipeSchema,
  type Recipe,
  type ResourceDemand,
} from "../recipe/schema";
import { buildPlan, planMeal } from "./plan";

type ActionInput = {
  id: string;
  durationMin: number;
  dependsOn?: string[];
  resources?: ResourceDemand[];
};

function makeRecipe(slug: string, actions: ActionInput[]): Recipe {
  return RecipeSchema.parse({
    schemaVersion: 1,
    slug,
    name: slug,
    description: "A recipe used by the scheduler tests.",
    servings: 1,
    ingredients: [{ name: "Ingredient", quantity: "1" }],
    components: [
      {
        id: "component",
        name: "Component",
        steps: [
          {
            id: "step",
            name: "Step",
            actions: actions.map((action) => ({
              id: action.id,
              name: action.id,
              instruction: action.id,
              durationMin: action.durationMin,
              dependsOn: action.dependsOn ?? [],
              resources: action.resources ?? [],
            })),
          },
        ],
      },
    ],
  });
}

function makeMeal(actions: ActionInput[]): Meal {
  return { recipes: [makeRecipe("test-recipe", actions)] };
}

function cook(units = 1): ResourceDemand[] {
  return [{ resource: "cook", units }];
}

function oven(units = 1): ResourceDemand[] {
  return [{ resource: "oven", units }];
}

function bowl(units = 1): ResourceDemand[] {
  return [{ resource: "bowl", units }];
}

describe("buildPlan", () => {
  it("schedules a dependency chain backwards from the serve time", () => {
    const plan = buildPlan(
      makeMeal([
        { id: "a", durationMin: 5, resources: cook() },
        {
          id: "b",
          durationMin: 10,
          dependsOn: ["a"],
          resources: oven(),
        },
        {
          id: "c",
          durationMin: 2,
          dependsOn: ["b"],
          resources: cook(),
        },
      ]),
      600,
    );

    const byId = new Map(
      plan.actions.map((action) => [action.actionId, action]),
    );

    expect(plan.startMin).toBe(583);
    expect(plan.spanMin).toBe(17);
    expect(byId.get("a")?.startMin).toBe(583);
    expect(byId.get("a")?.endMin).toBe(588);
    expect(byId.get("b")?.startMin).toBe(588);
    expect(byId.get("b")?.endMin).toBe(598);
    expect(byId.get("c")?.startMin).toBe(598);
    expect(byId.get("c")?.endMin).toBe(600);
  });

  it("overlaps actions that use different resources", () => {
    const plan = buildPlan(
      makeMeal([
        { id: "hands", durationMin: 10, resources: cook() },
        { id: "oven", durationMin: 30, resources: oven() },
      ]),
      600,
    );

    const byId = new Map(
      plan.actions.map((action) => [action.actionId, action]),
    );

    expect(byId.get("hands")?.startMin).toBe(590);
    expect(byId.get("oven")?.startMin).toBe(570);
    expect(byId.get("oven")?.endMin).toBe(600);
  });

  it("overlaps a bowl action with oven and cook actions", () => {
    const plan = buildPlan(
      makeMeal([
        { id: "marinate", durationMin: 20, resources: bowl() },
        { id: "preheat", durationMin: 10, resources: oven() },
        { id: "prep", durationMin: 5, resources: cook() },
      ]),
      600,
    );

    const byId = new Map(
      plan.actions.map((action) => [action.actionId, action]),
    );

    expect(byId.get("marinate")?.startMin).toBe(580);
    expect(byId.get("preheat")?.startMin).toBe(590);
    expect(byId.get("prep")?.startMin).toBe(595);
  });

  it("serializes two bowl actions when the bowl has capacity 1", () => {
    const plan = buildPlan(
      makeMeal([
        { id: "first", durationMin: 10, resources: bowl() },
        { id: "second", durationMin: 10, resources: bowl() },
      ]),
      600,
    );

    const starts = plan.actions.map((action) => action.startMin);

    expect(starts).toEqual([580, 590]);
  });

  it("serializes hands-on actions because the cook has capacity 1", () => {
    const plan = buildPlan(
      makeMeal([
        { id: "first", durationMin: 5, resources: cook() },
        { id: "second", durationMin: 5, resources: cook() },
      ]),
      600,
    );

    const byId = new Map(
      plan.actions.map((action) => [action.actionId, action]),
    );
    const first = byId.get("first");
    const second = byId.get("second");

    expect(first).toBeDefined();
    expect(second).toBeDefined();

    if (first && second) {
      expect(
        first.endMin <= second.startMin ||
          second.endMin <= first.startMin,
      ).toBe(true);
    }
  });

  it("allows two oven actions when the oven has capacity 2", () => {
    const meal = makeMeal([
      { id: "first", durationMin: 10, resources: oven() },
      { id: "second", durationMin: 10, resources: oven() },
    ]);
    const plan = buildPlan(meal, 600, {
      cook: 1,
      oven: 2,
      burner: 1,
      bowl: 1,
    });

    const starts = plan.actions.map((action) => action.startMin);

    expect(starts).toEqual([590, 590]);
  });

  it("serializes two oven actions when the oven has capacity 1", () => {
    const meal = makeMeal([
      { id: "first", durationMin: 10, resources: oven() },
      { id: "second", durationMin: 10, resources: oven() },
    ]);
    const plan = buildPlan(meal, 600, {
      cook: 1,
      oven: 1,
      burner: 1,
      bowl: 1,
    });

    const starts = plan.actions.map((action) => action.startMin);

    expect(starts).toEqual([580, 590]);
  });

  it("respects dependencies between actions", () => {
    const plan = buildPlan(
      makeMeal([
        { id: "a", durationMin: 5, resources: cook() },
        {
          id: "b",
          durationMin: 5,
          dependsOn: ["a"],
          resources: cook(),
        },
      ]),
      600,
    );

    const byId = new Map(
      plan.actions.map((action) => [action.actionId, action]),
    );

    expect(byId.get("a")?.endMin).toBeLessThanOrEqual(
      byId.get("b")?.startMin ?? Number.NEGATIVE_INFINITY,
    );
  });

  it("is deterministic", () => {
    const meal = makeMeal([
      { id: "a", durationMin: 5, resources: cook() },
      { id: "b", durationMin: 5, resources: oven() },
      { id: "c", durationMin: 5, dependsOn: ["a"] },
    ]);

    expect(buildPlan(meal, 600)).toEqual(
      buildPlan(meal, 600),
    );
  });

  it("rejects an action that demands more than the kitchen provides", () => {
    expect(() =>
      buildPlan(
        makeMeal([
          { id: "a", durationMin: 5, resources: oven(3) },
        ]),
        600,
      ),
    ).toThrow('the kitchen provides 2');
  });

  it("keeps recipe metadata on every scheduled action", () => {
    const meal: Meal = {
      recipes: [
        makeRecipe("first-recipe", [
          { id: "a", durationMin: 5, resources: cook() },
        ]),
        makeRecipe("second-recipe", [
          { id: "b", durationMin: 5, resources: oven() },
        ]),
      ],
    };
    const plan = buildPlan(meal, 600);

    expect(
      new Set(plan.actions.map((action) => action.recipeSlug)),
    ).toEqual(new Set(["first-recipe", "second-recipe"]));
  });
});

describe("planMeal", () => {
  it("reports a plan as feasible when it can start now", () => {
    const result = planMeal(
      makeMeal([{ id: "a", durationMin: 10, resources: cook() }]),
      100,
      90,
    );

    expect(result.status).toBe("feasible");
  });

  it("reports the earliest serve time when the requested one is too soon", () => {
    const result = planMeal(
      makeMeal([{ id: "a", durationMin: 10, resources: cook() }]),
      100,
      95,
    );

    expect(result.status).toBe("infeasible");

    if (result.status === "infeasible") {
      expect(result.earliestServeMin).toBe(105);
    }
  });
});
