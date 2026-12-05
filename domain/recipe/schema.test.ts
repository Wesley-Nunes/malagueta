import { describe, expect, it } from "vitest";
import { RESOURCE_CAPACITY, RecipeSchema } from "./schema";

type ActionInput = {
  id: string;
  durationMin?: number;
  dependsOn?: string[];
  resources?: Array<{ resource: string; units: number }>;
};

type StepInput = {
  id?: string;
  actions?: ActionInput[];
};

type ComponentInput = {
  id?: string;
  steps?: StepInput[];
};

type RecipeInput = {
  slug?: string;
  components?: ComponentInput[];
};

function makeAction(input: ActionInput) {
  return {
    id: input.id,
    name: `Action ${input.id}`,
    instruction: `Do ${input.id}.`,
    durationMin: input.durationMin ?? 5,
    dependsOn: input.dependsOn ?? [],
    resources: input.resources ?? [],
  };
}

function makeStep(input: StepInput = {}) {
  return {
    id: input.id ?? "step",
    name: "Step",
    actions: (input.actions ?? [{ id: "action" }]).map(makeAction),
  };
}

function makeComponent(input: ComponentInput = {}) {
  return {
    id: input.id ?? "component",
    name: "Component",
    steps: (input.steps ?? [{}]).map(makeStep),
  };
}

function makeRecipe(input: RecipeInput = {}) {
  return {
    schemaVersion: 1,
    slug: input.slug ?? "test-recipe",
    name: "Test recipe",
    description: "A recipe used by the schema tests.",
    servings: 2,
    ingredients: [{ name: "Ingredient", quantity: "1" }],
    components: (input.components ?? [{}]).map(makeComponent),
  };
}

function messagesOf(recipe: unknown): string[] {
  const result = RecipeSchema.safeParse(recipe);

  if (result.success) {
    return [];
  }

  return result.error.issues.map((issue) => issue.message);
}

describe("RecipeSchema", () => {
  it("accepts a valid recipe, including a bowl demand", () => {
    const result = RecipeSchema.safeParse(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [
                  {
                    id: "marinate-fish",
                    resources: [{ resource: "bowl", units: 1 }],
                  },
                  {
                    id: "bake-fish",
                    dependsOn: ["marinate-fish"],
                    resources: [{ resource: "oven", units: 2 }],
                  },
                ],
              },
            ],
          },
        ],
      }),
    );

    expect(result.success).toBe(true);
  });

  it("publishes the kitchen capacities for the planner", () => {
    expect(RESOURCE_CAPACITY).toEqual({
      cook: 1,
      oven: 2,
      burner: 1,
      bowl: 1,
    });
  });

  it("rejects a malformed slug", () => {
    const messages = messagesOf(makeRecipe({ slug: "Bad Slug" }));

    expect(
      messages.some((message) => message.includes("lowercase letters")),
    ).toBe(true);
  });

  it("rejects a malformed component id", () => {
    const messages = messagesOf(
      makeRecipe({ components: [{ id: "Bad Component" }] }),
    );

    expect(
      messages.some((message) => message.includes("lowercase letters")),
    ).toBe(true);
  });

  it("rejects a malformed step id", () => {
    const messages = messagesOf(
      makeRecipe({ components: [{ steps: [{ id: "bad--step" }] }] }),
    );

    expect(
      messages.some((message) => message.includes("lowercase letters")),
    ).toBe(true);
  });

  it("rejects a malformed action id", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          { steps: [{ actions: [{ id: "Bake Fish" }] }] },
        ],
      }),
    );

    expect(
      messages.some((message) => message.includes("lowercase letters")),
    ).toBe(true);
  });

  it("rejects duplicate component ids", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [{ id: "fish" }, { id: "fish" }],
      }),
    );

    expect(messages).toContain(
      'Duplicate component id "fish". Component ids must be unique within a recipe.',
    );
  });

  it("rejects duplicate step ids", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [{ steps: [{ id: "season" }, { id: "season" }] }],
      }),
    );

    expect(messages).toContain(
      'Duplicate step id "season". Step ids must be unique within a recipe.',
    );
  });

  it("rejects duplicate action ids", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [{ id: "bake-fish" }, { id: "bake-fish" }],
              },
            ],
          },
        ],
      }),
    );

    expect(messages).toContain(
      'Duplicate action id "bake-fish". Action ids must be unique within a recipe.',
    );
  });

  it("rejects a dependency on an unknown action", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [{ id: "bake-fish", dependsOn: ["missing"] }],
              },
            ],
          },
        ],
      }),
    );

    expect(messages).toContain(
      'Action "bake-fish" depends on unknown action "missing". Add the action or fix the id.',
    );
  });

  it("rejects a self dependency", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [{ id: "bake-fish", dependsOn: ["bake-fish"] }],
              },
            ],
          },
        ],
      }),
    );

    expect(messages).toContain(
      'Action "bake-fish" cannot depend on itself. Remove "bake-fish" from dependsOn.',
    );
  });

  it("rejects a dependency cycle", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [
                  { id: "first", dependsOn: ["second"] },
                  { id: "second", dependsOn: ["first"] },
                ],
              },
            ],
          },
        ],
      }),
    );

    expect(
      messages.some((message) => message.includes("Dependency cycle")),
    ).toBe(true);
  });

  it("rejects the same resource demanded twice in one action", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [
                  {
                    id: "bake-fish",
                    resources: [
                      { resource: "oven", units: 1 },
                      { resource: "oven", units: 1 },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      }),
    );

    expect(messages).toContain(
      'Action "bake-fish" demands "oven" more than once. Combine the demands into a single entry.',
    );
  });

  it("rejects a demand above the cook capacity", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [
                  {
                    id: "stir",
                    resources: [{ resource: "cook", units: 2 }],
                  },
                ],
              },
            ],
          },
        ],
      }),
    );

    expect(messages).toContain(
      'Action "stir" demands 2 units of "cook", but the kitchen provides 1. Reduce the demand or split the action.',
    );
  });

  it("rejects a demand above the oven capacity", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [
                  {
                    id: "bake",
                    resources: [{ resource: "oven", units: 3 }],
                  },
                ],
              },
            ],
          },
        ],
      }),
    );

    expect(messages).toContain(
      'Action "bake" demands 3 units of "oven", but the kitchen provides 2. Reduce the demand or split the action.',
    );
  });

  it("rejects a fractional duration", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [{ actions: [{ id: "bake", durationMin: 1.5 }] }],
          },
        ],
      }),
    );

    expect(
      messages.some((message) =>
        message.includes("whole number of minutes"),
      ),
    ).toBe(true);
  });

  it("rejects a zero duration", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [{ actions: [{ id: "bake", durationMin: 0 }] }],
          },
        ],
      }),
    );

    expect(
      messages.some((message) =>
        message.includes("greater than zero"),
      ),
    ).toBe(true);
  });
});
