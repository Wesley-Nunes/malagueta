import { z } from "zod";

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ID_MESSAGE =
  'Use lowercase letters, digits and single hyphens, for example "bake-fish".';
const SLUG_MESSAGE =
  'Use lowercase letters, digits and single hyphens, for example "oven-baked-fish-steaks".';

export const RESOURCE_IDS = ["cook", "oven", "burner", "bowl"] as const;

export const ResourceIdSchema = z.enum(RESOURCE_IDS);

export const RESOURCE_CAPACITY: Record<ResourceId, number> = {
  cook: 1,
  oven: 2,
  burner: 1,
  bowl: 1,
};

export const IdSchema = z
  .string()
  .min(1, "An id is required.")
  .regex(ID_PATTERN, ID_MESSAGE);

export const RecipeSlugSchema = z
  .string()
  .min(1, "A slug is required.")
  .regex(ID_PATTERN, SLUG_MESSAGE);

export const ResourceDemandSchema = z.object({
  resource: ResourceIdSchema,
  units: z
    .number()
    .int("Units must be a whole number.")
    .positive("Units must be at least 1."),
});

export const ActionSchema = z.object({
  id: IdSchema,
  name: z.string().min(1, "Give the action a name."),
  instruction: z.string().min(1, "Tell the cook what to do."),
  durationMin: z
    .number()
    .int("A duration must be a whole number of minutes.")
    .positive("A duration must be greater than zero."),
  dependsOn: z.array(IdSchema).default([]),
  resources: z.array(ResourceDemandSchema).default([]),
});

export const StepSchema = z.object({
  id: IdSchema,
  name: z.string().min(1, "Give the step a name."),
  actions: z.array(ActionSchema).min(1, "A step needs at least one action."),
});

export const ComponentSchema = z.object({
  id: IdSchema,
  name: z.string().min(1, "Give the component a name."),
  steps: z
    .array(StepSchema)
    .min(1, "A component needs at least one step."),
});

export const IngredientSchema = z.object({
  name: z.string().min(1, "An ingredient needs a name."),
  quantity: z.string().min(1, "An ingredient needs a quantity."),
});

export const RecipeSchema = z
  .object({
    schemaVersion: z.literal(1, "schemaVersion must be 1."),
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
  .superRefine((recipe, ctx) => {
    const componentIds = new Set<string>();
    const stepIds = new Set<string>();
    const actionIds = new Set<string>();
    const actionPaths = new Map<string, (string | number)[]>();
    const actionDependencies = new Map<string, string[]>();

    recipe.components.forEach((component, componentIndex) => {
      const componentPath: (string | number)[] = [
        "components",
        componentIndex,
      ];

      if (componentIds.has(component.id)) {
        ctx.addIssue({
          code: "custom",
          message: `Duplicate component id "${component.id}". Component ids must be unique within a recipe.`,
          path: [...componentPath, "id"],
        });
      }
      componentIds.add(component.id);

      component.steps.forEach((step, stepIndex) => {
        const stepPath: (string | number)[] = [
          ...componentPath,
          "steps",
          stepIndex,
        ];

        if (stepIds.has(step.id)) {
          ctx.addIssue({
            code: "custom",
            message: `Duplicate step id "${step.id}". Step ids must be unique within a recipe.`,
            path: [...stepPath, "id"],
          });
        }
        stepIds.add(step.id);

        step.actions.forEach((action, actionIndex) => {
          const actionPath: (string | number)[] = [
            ...stepPath,
            "actions",
            actionIndex,
          ];

          if (actionIds.has(action.id)) {
            ctx.addIssue({
              code: "custom",
              message: `Duplicate action id "${action.id}". Action ids must be unique within a recipe.`,
              path: [...actionPath, "id"],
            });
          }
          actionIds.add(action.id);
          actionPaths.set(action.id, actionPath);
          actionDependencies.set(action.id, action.dependsOn);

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
                message: `Action "${action.id}" demands ${demand.units} units of "${demand.resource}", but the kitchen provides ${capacity}. Reduce the demand or split the action.`,
                path: [...actionPath, "resources", demandIndex, "units"],
              });
            }
          });
        });
      });
    });

    for (const [actionId, dependencies] of actionDependencies) {
      const actionPath = actionPaths.get(actionId) ?? [];

      dependencies.forEach((dependency, dependencyIndex) => {
        if (dependency === actionId) {
          ctx.addIssue({
            code: "custom",
            message: `Action "${actionId}" cannot depend on itself. Remove "${actionId}" from dependsOn.`,
            path: [...actionPath, "dependsOn", dependencyIndex],
          });
          return;
        }

        if (!actionIds.has(dependency)) {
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
            path: actionPaths.get(actionId) ?? [],
          });
        }
        return;
      }

      visitState.set(actionId, "visiting");
      stack.push(actionId);

      for (const dependency of actionDependencies.get(actionId) ?? []) {
        if (dependency !== actionId && actionIds.has(dependency)) {
          visit(dependency);
        }
      }

      stack.pop();
      visitState.set(actionId, "visited");
    };

    for (const actionId of actionIds) {
      visit(actionId);
    }
  });

export type ResourceId = z.infer<typeof ResourceIdSchema>;
export type ResourceDemand = z.infer<typeof ResourceDemandSchema>;
export type Action = z.infer<typeof ActionSchema>;
export type Step = z.infer<typeof StepSchema>;
export type Component = z.infer<typeof ComponentSchema>;
export type Ingredient = z.infer<typeof IngredientSchema>;
export type Recipe = z.infer<typeof RecipeSchema>;
