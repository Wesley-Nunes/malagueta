import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";

import { RESOURCE_CAPACITY, RecipeSchema, type DurationKind } from "./schema";
import { findAction, makeRecipe } from "../../test/fixtures/recipe";

function messagesOf(recipe: unknown): string[] {
  const result = RecipeSchema.safeParse(recipe);

  if (result.success) {
    return [];
  }

  return result.error.issues.map((issue) => issue.message);
}

function recipeWithIngredients(
  measurementSystem: "metric" | "imperial",
  ingredients: unknown[],
) {
  return makeRecipe({ measurementSystem, ingredients });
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

  it("rejects an unknown action field", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [{ actions: [{ id: "bake-fish", time: 5 }] }],
          },
        ],
      }),
    );

    expect(messages.some((message) => message.includes("time"))).toBe(true);
  });

  it("rejects an unknown step field", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [{ steps: [{ durationMin: 5 }] }],
      }),
    );

    expect(
      messages.some((message) => message.includes("durationMin")),
    ).toBe(true);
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

  it("rejects a version 1 recipe with a message naming version 2", () => {
    const messages = messagesOf({ ...makeRecipe(), schemaVersion: 1 });

    expect(messages).toContain("schemaVersion must be 2.");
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

  it("keeps the first action's diagnostics when an id is duplicated", () => {
    const result = RecipeSchema.safeParse(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [
                  { id: "bake-fish" },
                  { id: "bake-fish", dependsOn: ["missing"] },
                ],
              },
            ],
          },
        ],
      }),
    );

    expect(result.success).toBe(false);

    if (result.success) {
      return;
    }

    const duplicate = result.error.issues.find((issue) =>
      issue.message.startsWith('Duplicate action id "bake-fish"'),
    );

    expect(duplicate?.path).toEqual([
      "components",
      0,
      "steps",
      0,
      "actions",
      1,
      "id",
    ]);

    expect(
      result.error.issues.some(
        (issue) =>
          issue.message.includes('depends on unknown action "missing"') &&
          issue.path[4] === 0,
      ),
    ).toBe(false);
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

  it("rejects an unknown resource", () => {
    const result = RecipeSchema.safeParse(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [
                  {
                    id: "grill-fish",
                    resources: [{ resource: "grill", units: 1 }],
                  },
                ],
              },
            ],
          },
        ],
      }),
    );

    expect(result.success).toBe(false);

    if (result.success) {
      return;
    }

    expect(
      result.error.issues.some((issue) =>
        issue.path.includes("resource"),
      ),
    ).toBe(true);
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

  it("rejects units that are zero, negative or fractional", () => {
    const zero = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [
                  {
                    id: "stir",
                    resources: [{ resource: "cook", units: 0 }],
                  },
                ],
              },
            ],
          },
        ],
      }),
    );
    const negative = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [
                  {
                    id: "stir",
                    resources: [{ resource: "cook", units: -1 }],
                  },
                ],
              },
            ],
          },
        ],
      }),
    );
    const fractional = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [
              {
                actions: [
                  {
                    id: "stir",
                    resources: [{ resource: "cook", units: 1.5 }],
                  },
                ],
              },
            ],
          },
        ],
      }),
    );

    expect(zero).toContain("Units must be at least 1.");
    expect(negative).toContain("Units must be at least 1.");
    expect(fractional).toContain("Units must be a whole number.");
  });

  it("rejects an empty ingredients list", () => {
    const messages = messagesOf({ ...makeRecipe(), ingredients: [] });

    expect(messages).toContain("A recipe needs at least one ingredient.");
  });

  it("rejects an empty components list", () => {
    const messages = messagesOf({ ...makeRecipe(), components: [] });

    expect(messages).toContain("A recipe needs at least one component.");
  });

  it("rejects a component with no steps", () => {
    const messages = messagesOf(
      makeRecipe({ components: [{ steps: [] }] }),
    );

    expect(messages).toContain("A component needs at least one step.");
  });

  it("rejects a step with no actions", () => {
    const messages = messagesOf(
      makeRecipe({ components: [{ steps: [{ actions: [] }] }] }),
    );

    expect(messages).toContain("A step needs at least one action.");
  });

  it("rejects an empty recipe name", () => {
    const messages = messagesOf({ ...makeRecipe(), name: "" });

    expect(messages).toContain("Give the recipe a name.");
  });

  it("rejects an empty action name", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          { steps: [{ actions: [{ id: "bake", name: "" }] }] },
        ],
      }),
    );

    expect(messages).toContain("Give the action a name.");
  });

  it("rejects an empty action instruction", () => {
    const messages = messagesOf(
      makeRecipe({
        components: [
          {
            steps: [
              { actions: [{ id: "bake", instruction: "" }] },
            ],
          },
        ],
      }),
    );

    expect(messages).toContain("Tell the cook what to do.");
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

  describe("measurement system", () => {
    it("requires a measurement system", () => {
      const recipe: Record<string, unknown> = { ...makeRecipe() };
      delete recipe.measurementSystem;

      expect(messagesOf(recipe)).toContain(
        'measurementSystem must be "metric" or "imperial".',
      );
    });

    it("rejects an unknown measurement system", () => {
      const messages = messagesOf({
        ...makeRecipe(),
        measurementSystem: "nautical",
      });

      expect(messages).toContain(
        'measurementSystem must be "metric" or "imperial".',
      );
    });
  });

  describe("ingredients", () => {
    it("defaults optional to false", () => {
      const result = RecipeSchema.safeParse(
        recipeWithIngredients("metric", [
          { name: "Fish steaks", quantity: 800, measurement: "g" },
        ]),
      );

      expect(result.success).toBe(true);

      if (!result.success) {
        return;
      }

      expect(result.data.ingredients[0]?.optional).toBe(false);
    });

    it("accepts an optional ingredient", () => {
      const result = RecipeSchema.safeParse(
        recipeWithIngredients("metric", [
          { name: "Salt", measurement: "to-taste", optional: true },
        ]),
      );

      expect(result.success).toBe(true);

      if (!result.success) {
        return;
      }

      expect(result.data.ingredients[0]?.optional).toBe(true);
    });

    it("rejects a string, zero, negative or non-finite quantity", () => {
      const stringQuantity = messagesOf(
        recipeWithIngredients("metric", [
          { name: "Fish", quantity: "800", measurement: "g" },
        ]),
      );
      const zeroQuantity = messagesOf(
        recipeWithIngredients("metric", [
          { name: "Fish", quantity: 0, measurement: "g" },
        ]),
      );
      const negativeQuantity = messagesOf(
        recipeWithIngredients("metric", [
          { name: "Fish", quantity: -5, measurement: "g" },
        ]),
      );
      const infiniteQuantity = messagesOf(
        recipeWithIngredients("metric", [
          {
            name: "Fish",
            quantity: Number.POSITIVE_INFINITY,
            measurement: "g",
          },
        ]),
      );

      expect(stringQuantity).toContain(
        "An ingredient quantity must be a positive finite number.",
      );
      expect(zeroQuantity).toContain(
        "An ingredient quantity must be greater than zero.",
      );
      expect(negativeQuantity).toContain(
        "An ingredient quantity must be greater than zero.",
      );
      expect(infiniteQuantity).toContain(
        "An ingredient quantity must be a positive finite number.",
      );
    });

    it("requires a whole-number quantity for shared count units", () => {
      const fractional = messagesOf(
        recipeWithIngredients("metric", [
          { name: "Lemon", quantity: 1.5, measurement: "piece" },
        ]),
      );

      expect(fractional).toContain(
        'An ingredient measured in "piece" needs a whole-number quantity.',
      );

      const whole = RecipeSchema.safeParse(
        recipeWithIngredients("metric", [
          { name: "Lemon", quantity: 2, measurement: "piece" },
        ]),
      );

      expect(whole.success).toBe(true);
    });

    it("allows decimal quantities for mass and volume", () => {
      const result = RecipeSchema.safeParse(
        recipeWithIngredients("metric", [
          { name: "Fish", quantity: 800.5, measurement: "g" },
          { name: "Olive oil", quantity: 2.25, measurement: "ml" },
        ]),
      );

      expect(result.success).toBe(true);
    });

    it("accepts to-taste with no quantity in both systems", () => {
      for (const measurementSystem of ["metric", "imperial"] as const) {
        const result = RecipeSchema.safeParse(
          recipeWithIngredients(measurementSystem, [
            { name: "Salt", measurement: "to-taste" },
          ]),
        );

        expect(result.success).toBe(true);
      }
    });

    it("rejects a to-taste ingredient that declares a quantity", () => {
      const messages = messagesOf(
        recipeWithIngredients("metric", [
          { name: "Salt", quantity: 1, measurement: "to-taste" },
        ]),
      );

      expect(messages).toContain(
        'An ingredient measured in "to-taste" must omit quantity.',
      );
    });

    it("requires a quantity for any measurement other than to-taste", () => {
      const messages = messagesOf(
        recipeWithIngredients("metric", [
          { name: "Fish", measurement: "g" },
        ]),
      );

      expect(messages).toContain(
        'An ingredient needs a quantity unless the measurement is "to-taste".',
      );
    });

    it("rejects an imperial unit in a metric recipe, naming the system", () => {
      const messages = messagesOf(
        recipeWithIngredients("metric", [
          { name: "Olive oil", quantity: 2, measurement: "tbsp" },
        ]),
      );

      expect(messages).toContain(
        'Ingredient "Olive oil" uses the imperial unit "tbsp" in a metric recipe. Use a metric unit or a shared count unit.',
      );
    });

    it("rejects a metric unit in an imperial recipe, naming the system", () => {
      const messages = messagesOf(
        recipeWithIngredients("imperial", [
          { name: "Fish", quantity: 800, measurement: "g" },
        ]),
      );

      expect(messages).toContain(
        'Ingredient "Fish" uses the metric unit "g" in an imperial recipe. Use an imperial unit or a shared count unit.',
      );
    });

    it("accepts shared count units in both systems", () => {
      for (const measurementSystem of ["metric", "imperial"] as const) {
        const result = RecipeSchema.safeParse(
          recipeWithIngredients(measurementSystem, [
            { name: "Garlic", quantity: 2, measurement: "clove" },
          ]),
        );

        expect(result.success).toBe(true);
      }
    });

    it("rejects an unknown measurement", () => {
      const messages = messagesOf(
        recipeWithIngredients("metric", [
          { name: "Fish", quantity: 1, measurement: "stone" },
        ]),
      );

      expect(messages).toContain(
        "An ingredient measurement must be a unit from the recipe's measurement system or a shared count unit.",
      );
    });
  });

  describe("action duration", () => {
    it("defaults durationKind to fixed", () => {
      const result = RecipeSchema.safeParse(makeRecipe());

      expect(result.success).toBe(true);

      if (!result.success) {
        return;
      }

      expect(findAction(result.data, "action")?.durationKind).toBe("fixed");
    });

    it("rejects an unknown duration kind", () => {
      const messages = messagesOf(
        makeRecipe({
          components: [
            {
              steps: [
                {
                  actions: [
                    {
                      id: "bake",
                      durationKind: "about-right" as DurationKind,
                    },
                  ],
                },
              ],
            },
          ],
        }),
      );

      expect(messages).toContain(
        'durationKind must be "fixed" or "estimate".',
      );
    });

    it("rejects doneWhen on a fixed action", () => {
      const messages = messagesOf(
        makeRecipe({
          components: [
            {
              steps: [
                {
                  actions: [
                    {
                      id: "bake",
                      doneWhen: "the fish flakes",
                    },
                  ],
                },
              ],
            },
          ],
        }),
      );

      expect(messages).toContain(
        'Action "bake" is fixed and must not declare doneWhen.',
      );
    });

    it("requires a non-empty doneWhen for an estimated action", () => {
      const missing = messagesOf(
        makeRecipe({
          components: [
            {
              steps: [
                {
                  actions: [{ id: "bake", durationKind: "estimate" }],
                },
              ],
            },
          ],
        }),
      );
      const empty = messagesOf(
        makeRecipe({
          components: [
            {
              steps: [
                {
                  actions: [
                    {
                      id: "bake",
                      durationKind: "estimate",
                      doneWhen: "",
                    },
                  ],
                },
              ],
            },
          ],
        }),
      );

      expect(missing).toContain(
        'Action "bake" is an estimate and needs a non-empty doneWhen.',
      );
      expect(empty).toContain(
        'Action "bake" is an estimate and needs a non-empty doneWhen.',
      );
    });

    it("accepts an estimated action with a criterion", () => {
      const result = RecipeSchema.safeParse(
        makeRecipe({
          components: [
            {
              steps: [
                {
                  actions: [
                    {
                      id: "bake",
                      durationMin: 15,
                      durationKind: "estimate",
                      doneWhen: "the flesh flakes and the centre is just done",
                    },
                  ],
                },
              ],
            },
          ],
        }),
      );

      expect(result.success).toBe(true);

      if (!result.success) {
        return;
      }

      expect(findAction(result.data, "bake")?.doneWhen).toBe(
        "the flesh flakes and the centre is just done",
      );
    });
  });
});

describe("the worked example in docs/RECIPE_FORMAT.md", () => {
  it("parses with RecipeSchema", async () => {
    const markdown = await readFile(
      new URL("../../docs/RECIPE_FORMAT.md", import.meta.url),
      "utf8",
    );
    const jsonBlock = /```json[ \t]*\r?\n([\s\S]*?)```/.exec(markdown);

    expect(jsonBlock?.[1]).toBeDefined();

    const example: unknown = JSON.parse(jsonBlock?.[1] ?? "");
    const result = RecipeSchema.safeParse(example);

    expect(result.success).toBe(true);
  });
});
