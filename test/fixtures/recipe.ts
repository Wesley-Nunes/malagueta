import type { Action, DurationKind, Recipe } from "../../domain/recipe/schema";

export type ActionInput = {
  id: string;
  name?: string;
  instruction?: string;
  durationMin?: number;
  durationKind?: DurationKind;
  doneWhen?: string;
  dependsOn?: string[];
  resources?: Array<{ resource: string; units: number }>;
  [extra: string]: unknown;
};

export type StepInput = {
  id?: string;
  actions?: ActionInput[];
  [extra: string]: unknown;
};

export type ComponentInput = {
  id?: string;
  steps?: StepInput[];
};

export type RecipeInput = {
  slug?: string;
  measurementSystem?: "metric" | "imperial";
  ingredients?: unknown[];
  components?: ComponentInput[];
};

export function makeAction(input: ActionInput) {
  const {
    id,
    name = `Action ${id}`,
    instruction = `Do ${id}.`,
    durationMin = 5,
    durationKind = "fixed",
    dependsOn = [],
    resources = [],
    ...rest
  } = input;

  return {
    ...rest,
    id,
    name,
    instruction,
    durationMin,
    durationKind,
    dependsOn,
    resources,
  };
}

export function makeStep(input: StepInput = {}) {
  const { id = "step", actions = [{ id: "action" }], ...rest } = input;

  return {
    ...rest,
    id,
    name: "Step",
    actions: actions.map(makeAction),
  };
}

export function makeComponent(input: ComponentInput = {}) {
  return {
    id: input.id ?? "component",
    name: "Component",
    steps: (input.steps ?? [{}]).map(makeStep),
  };
}

export function makeRecipe(input: RecipeInput = {}) {
  return {
    schemaVersion: 2,
    measurementSystem: input.measurementSystem ?? "metric",
    slug: input.slug ?? "test-recipe",
    name: "Test recipe",
    description: "A recipe used by the tests.",
    servings: 2,
    ingredients: input.ingredients ?? [
      { name: "Ingredient", quantity: 1, measurement: "g", optional: false },
    ],
    components: (input.components ?? [{}]).map(makeComponent),
  };
}

export function findAction(recipe: Recipe, actionId: string): Action | undefined {
  for (const component of recipe.components) {
    for (const step of component.steps) {
      for (const action of step.actions) {
        if (action.id === actionId) {
          return action;
        }
      }
    }
  }

  return undefined;
}
