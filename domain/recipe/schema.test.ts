import { describe, expect, it } from "vitest";
import { RecipeSchema, type ResourceId } from "./schema";

type ActionInput = {
  id: string;
  dependsOn?: string[];
  durationMin?: number;
  resources?: Array<{
    resource: ResourceId;
    units: number;
  }>;
};

function recipeWith(
  actions: ActionInput[],
  overrides: Record<string, unknown> = {},
) {
  return {
    schemaVersion: 1,
    slug: "test-recipe",
    name: "Test recipe",
    description: "A recipe used by the schema tests.",
    servings: 2,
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
              durationMin: action.durationMin ?? 5,
              dependsOn: action.dependsOn ?? [],
              resources: action.resources ?? [],
            })),
          },
        ],
      },
    ],
    ...overrides,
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
  it("accepts a valid recipe", () => {
    const result = RecipeSchema.safeParse(recipeWith([{ id: "action" }]));

    expect(result.success).toBe(true);
  });

  it("accepts a bowl resource", () => {
    const result = RecipeSchema.safeParse(
      recipeWith([
        {
          id: "marinate",
          resources: [{ resource: "bowl", units: 1 }],
        },
      ]),
    );

    expect(result.success).toBe(true);
  });

  it("rejects duplicate action ids", () => {
    const messages = messagesOf(
      recipeWith([{ id: "action" }, { id: "action" }]),
    );

    expect(messages).toContain('Duplicate action id "action".');
  });

  it("rejects an unknown dependency", () => {
    const messages = messagesOf(
      recipeWith([{ id: "action", dependsOn: ["missing"] }]),
    );

    expect(messages).toContain(
      'Action "action" depends on unknown action "missing".',
    );
  });

  it("rejects a self dependency", () => {
    const messages = messagesOf(
      recipeWith([{ id: "action", dependsOn: ["action"] }]),
    );

    expect(messages).toContain(
      'Action "action" cannot depend on itself.',
    );
  });

  it("rejects a dependency cycle", () => {
    const messages = messagesOf(
      recipeWith([
        { id: "a", dependsOn: ["b"] },
        { id: "b", dependsOn: ["a"] },
      ]),
    );

    expect(
      messages.some((message) => message.includes("Dependency cycle")),
    ).toBe(true);
  });

  it("rejects the same resource twice in one action", () => {
    const messages = messagesOf(
      recipeWith([
        {
          id: "action",
          resources: [
            { resource: "cook", units: 1 },
            { resource: "cook", units: 1 },
          ],
        },
      ]),
    );

    expect(messages).toContain(
      'Action "action" demands "cook" more than once.',
    );
  });

  it("rejects a malformed slug", () => {
    const messages = messagesOf(
      recipeWith([{ id: "action" }], { slug: "Bad Slug" }),
    );

    expect(
      messages.some((message) =>
        message.includes("lowercase letters"),
      ),
    ).toBe(true);
  });

  it("rejects a fractional duration", () => {
    const messages = messagesOf(
      recipeWith([{ id: "action", durationMin: 1.5 }]),
    );

    expect(messages.length).toBeGreaterThan(0);
  });
});
