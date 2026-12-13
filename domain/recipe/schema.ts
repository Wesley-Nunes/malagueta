import { z } from "zod";

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function identifierSchema(requiredMessage: string, example: string) {
  return z
    .string()
    .min(1, requiredMessage)
    .regex(
      ID_PATTERN,
      `Use lowercase letters, digits and single hyphens, for example "${example}".`,
    );
}

function reportDuplicateId(
  ctx: z.RefinementCtx,
  ids: Set<string>,
  id: string,
  kind: "component" | "step" | "action",
  path: (string | number)[],
): void {
  if (ids.has(id)) {
    const label = kind.charAt(0).toUpperCase() + kind.slice(1);

    ctx.addIssue({
      code: "custom",
      message: `Duplicate ${kind} id "${id}". ${label} ids must be unique within a recipe.`,
      path: [...path, "id"],
    });
    return;
  }

  ids.add(id);
}

export const RESOURCE_IDS = ["cook", "oven", "burner", "bowl"] as const;

export const ResourceIdSchema = z.enum(RESOURCE_IDS);

export const RESOURCE_CAPACITY: Record<ResourceId, number> = {
  cook: 1,
  oven: 2,
  burner: 1,
  bowl: 1,
};

export const MEASUREMENT_SYSTEMS = ["metric", "imperial"] as const;

export const METRIC_UNITS = ["mg", "g", "kg", "ml", "l"] as const;

export const IMPERIAL_UNITS = [
  "oz",
  "lb",
  "tsp",
  "tbsp",
  "cup",
  "fl-oz",
] as const;

export const SHARED_COUNT_UNITS = [
  "piece",
  "clove",
  "slice",
  "sprig",
  "bunch",
  "handful",
  "pinch",
  "to-taste",
] as const;

export const MEASUREMENT_UNITS = [
  ...METRIC_UNITS,
  ...IMPERIAL_UNITS,
  ...SHARED_COUNT_UNITS,
] as const;

const METRIC_UNIT_SET: ReadonlySet<string> = new Set(METRIC_UNITS);
const IMPERIAL_UNIT_SET: ReadonlySet<string> = new Set(IMPERIAL_UNITS);
const SHARED_COUNT_UNIT_SET: ReadonlySet<string> = new Set(SHARED_COUNT_UNITS);

const UNITS_BY_SYSTEM: Record<MeasurementSystem, ReadonlySet<string>> = {
  metric: METRIC_UNIT_SET,
  imperial: IMPERIAL_UNIT_SET,
};

export const MeasurementSystemSchema = z.enum(MEASUREMENT_SYSTEMS, {
  error: 'measurementSystem must be "metric" or "imperial".',
});

export const MeasurementUnitSchema = z.enum(MEASUREMENT_UNITS, {
  error:
    "An ingredient measurement must be a unit from the recipe's measurement system or a shared count unit.",
});

export const DurationKindSchema = z.enum(["fixed", "estimate"], {
  error: 'durationKind must be "fixed" or "estimate".',
});

export const IdSchema = identifierSchema("An id is required.", "bake-fish");

export const RecipeSlugSchema = identifierSchema(
  "A slug is required.",
  "oven-baked-fish-steaks",
);

export const ResourceDemandSchema = z
  .object({
    resource: ResourceIdSchema,
    units: z
      .number()
      .int("Units must be a whole number.")
      .positive("Units must be at least 1."),
  })
  .strict();

/**
 * The single wording for a demand that exceeds the available capacity, shared
 * by schema validation and plan generation so the rule has one definition.
 */
export function resourceCapacityError(
  actionId: string,
  demand: ResourceDemand,
  capacity: number,
): string {
  return `Action "${actionId}" demands ${demand.units} units of "${demand.resource}", but the kitchen provides ${capacity}. Reduce the demand or split the action.`;
}

export const ActionSchema = z
  .object({
    id: IdSchema,
    name: z.string().min(1, "Give the action a name."),
    instruction: z.string().min(1, "Tell the cook what to do."),
    durationMin: z
      .number()
      .int("A duration must be a whole number of minutes.")
      .positive("A duration must be greater than zero."),
    durationKind: DurationKindSchema.default("fixed"),
    doneWhen: z.string().optional(),
    dependsOn: z.array(IdSchema).default([]),
    resources: z.array(ResourceDemandSchema).default([]),
  })
  .strict()
  .superRefine((action, ctx) => {
    if (action.durationKind === "estimate") {
      if (action.doneWhen === undefined || action.doneWhen.trim() === "") {
        ctx.addIssue({
          code: "custom",
          message: `Action "${action.id}" is an estimate and needs a non-empty doneWhen.`,
          path: ["doneWhen"],
        });
      }

      return;
    }

    if (action.doneWhen !== undefined) {
      ctx.addIssue({
        code: "custom",
        message: `Action "${action.id}" is fixed and must not declare doneWhen.`,
        path: ["doneWhen"],
      });
    }
  });

export const StepSchema = z
  .object({
    id: IdSchema,
    name: z.string().min(1, "Give the step a name."),
    actions: z.array(ActionSchema).min(1, "A step needs at least one action."),
  })
  .strict();

export const ComponentSchema = z
  .object({
    id: IdSchema,
    name: z.string().min(1, "Give the component a name."),
    steps: z
      .array(StepSchema)
      .min(1, "A component needs at least one step."),
  })
  .strict();

export const IngredientSchema = z
  .object({
    name: z.string().min(1, "An ingredient needs a name."),
    quantity: z
      .number({
        error: "An ingredient quantity must be a positive finite number.",
      })
      .positive("An ingredient quantity must be greater than zero.")
      .optional(),
    measurement: MeasurementUnitSchema,
    optional: z.boolean().default(false),
  })
  .strict()
  .superRefine((ingredient, ctx) => {
    if (ingredient.measurement === "to-taste") {
      if (ingredient.quantity !== undefined) {
        ctx.addIssue({
          code: "custom",
          message: 'An ingredient measured in "to-taste" must omit quantity.',
          path: ["quantity"],
        });
      }

      return;
    }

    if (ingredient.quantity === undefined) {
      ctx.addIssue({
        code: "custom",
        message:
          'An ingredient needs a quantity unless the measurement is "to-taste".',
        path: ["quantity"],
      });

      return;
    }

    if (
      SHARED_COUNT_UNIT_SET.has(ingredient.measurement) &&
      !Number.isInteger(ingredient.quantity)
    ) {
      ctx.addIssue({
        code: "custom",
        message: `An ingredient measured in "${ingredient.measurement}" needs a whole-number quantity.`,
        path: ["quantity"],
      });
    }
  });

export const RecipeSchema = z
  .object({
    schemaVersion: z.literal(2, "schemaVersion must be 2."),
    measurementSystem: MeasurementSystemSchema,
    slug: RecipeSlugSchema,
    name: z.string().min(1, "Give the recipe a name."),
    description: z.string().min(1, "Give the recipe a description."),
    servings: z
      .number()
      .int("Servings must be a whole number.")
      .positive("Servings must be at least 1."),
    ingredients: z
      .array(IngredientSchema)
      .min(1, "A recipe needs at least one ingredient."),
    components: z
      .array(ComponentSchema)
      .min(1, "A recipe needs at least one component."),
  })
  .strict()
  .superRefine((recipe, ctx) => {
    recipe.ingredients.forEach((ingredient, ingredientIndex) => {
      const otherSystem =
        recipe.measurementSystem === "metric" ? "imperial" : "metric";

      if (UNITS_BY_SYSTEM[otherSystem].has(ingredient.measurement)) {
        const recipeSystem =
          recipe.measurementSystem === "imperial" ? "an imperial" : "a metric";

        ctx.addIssue({
          code: "custom",
          message: `Ingredient "${ingredient.name}" uses the ${otherSystem} unit "${ingredient.measurement}" in ${recipeSystem} recipe. Use ${recipeSystem} unit or a shared count unit.`,
          path: ["ingredients", ingredientIndex, "measurement"],
        });
      }
    });

    const componentIds = new Set<string>();
    const stepIds = new Set<string>();
    const actionsById = new Map<
      string,
      { path: (string | number)[]; dependencies: string[] }
    >();

    recipe.components.forEach((component, componentIndex) => {
      const componentPath: (string | number)[] = [
        "components",
        componentIndex,
      ];

      reportDuplicateId(
        ctx,
        componentIds,
        component.id,
        "component",
        componentPath,
      );

      component.steps.forEach((step, stepIndex) => {
        const stepPath: (string | number)[] = [
          ...componentPath,
          "steps",
          stepIndex,
        ];

        reportDuplicateId(ctx, stepIds, step.id, "step", stepPath);

        step.actions.forEach((action, actionIndex) => {
          const actionPath: (string | number)[] = [
            ...stepPath,
            "actions",
            actionIndex,
          ];

          if (actionsById.has(action.id)) {
            ctx.addIssue({
              code: "custom",
              message: `Duplicate action id "${action.id}". Action ids must be unique within a recipe.`,
              path: [...actionPath, "id"],
            });
          } else {
            // Keep the first occurrence so a later duplicate cannot overwrite
            // the path or dependencies used for diagnostics and cycle checks.
            actionsById.set(action.id, {
              path: actionPath,
              dependencies: action.dependsOn,
            });
          }

          const seenResources = new Set<string>();

          action.resources.forEach((demand, demandIndex) => {
            if (seenResources.has(demand.resource)) {
              ctx.addIssue({
                code: "custom",
                message: `Action "${action.id}" demands "${demand.resource}" more than once. Combine the demands into a single entry.`,
                path: [...actionPath, "resources", demandIndex],
              });
            }
            seenResources.add(demand.resource);

            const capacity = RESOURCE_CAPACITY[demand.resource];

            if (demand.units > capacity) {
              ctx.addIssue({
                code: "custom",
                message: resourceCapacityError(action.id, demand, capacity),
                path: [...actionPath, "resources", demandIndex, "units"],
              });
            }
          });
        });
      });
    });

    for (const [actionId, { path: actionPath, dependencies }] of actionsById) {
      dependencies.forEach((dependency, dependencyIndex) => {
        if (dependency === actionId) {
          ctx.addIssue({
            code: "custom",
            message: `Action "${actionId}" cannot depend on itself. Remove "${actionId}" from dependsOn.`,
            path: [...actionPath, "dependsOn", dependencyIndex],
          });
          return;
        }

        if (!actionsById.has(dependency)) {
          ctx.addIssue({
            code: "custom",
            message: `Action "${actionId}" depends on unknown action "${dependency}". Add the action or fix the id.`,
            path: [...actionPath, "dependsOn", dependencyIndex],
          });
        }
      });
    }

    const visitState = new Map<string, "visiting" | "visited">();
    const stack: string[] = [];
    let cycleReported = false;

    const visit = (actionId: string): void => {
      if (visitState.get(actionId) === "visited") {
        return;
      }

      if (visitState.get(actionId) === "visiting") {
        if (!cycleReported) {
          cycleReported = true;
          const cycleStart = stack.indexOf(actionId);
          const cycle = [
            ...stack.slice(cycleStart === -1 ? 0 : cycleStart),
            actionId,
          ].join(" -> ");

          ctx.addIssue({
            code: "custom",
            message: `Dependency cycle detected: ${cycle}. Remove one dependency to break it.`,
            path: actionsById.get(actionId)?.path ?? [],
          });
        }
        return;
      }

      visitState.set(actionId, "visiting");
      stack.push(actionId);

      for (const dependency of actionsById.get(actionId)?.dependencies ?? []) {
        if (dependency !== actionId && actionsById.has(dependency)) {
          visit(dependency);
        }
      }

      stack.pop();
      visitState.set(actionId, "visited");
    };

    for (const actionId of actionsById.keys()) {
      visit(actionId);
    }
  });

export type ResourceId = z.infer<typeof ResourceIdSchema>;
export type ResourceDemand = z.infer<typeof ResourceDemandSchema>;
export type MeasurementSystem = z.infer<typeof MeasurementSystemSchema>;
export type MeasurementUnit = z.infer<typeof MeasurementUnitSchema>;
export type DurationKind = z.infer<typeof DurationKindSchema>;
export type Action = z.infer<typeof ActionSchema>;
export type Step = z.infer<typeof StepSchema>;
export type Component = z.infer<typeof ComponentSchema>;
export type Ingredient = z.infer<typeof IngredientSchema>;
export type Recipe = z.infer<typeof RecipeSchema>;
