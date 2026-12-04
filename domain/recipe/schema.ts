import { z } from "zod";

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const IdSchema = z
  .string()
  .min(1, "An id is required.")
  .regex(ID_PATTERN, "Use lowercase letters, digits and single hyphens.");

export const RecipeSlugSchema = IdSchema;

export const ResourceIdSchema = z.enum([
  "cook",
  "oven",
  "burner",
  "bowl",
]);

export const ResourceDemandSchema = z.object({
  resource: ResourceIdSchema,
  units: z.number().int().positive(),
});

export const ActionSchema = z.object({
  id: IdSchema,
  name: z.string().min(1),
  instruction: z.string().min(1),
  durationMin: z.number().int().positive(),
  dependsOn: z.array(IdSchema).default([]),
  resources: z.array(ResourceDemandSchema).default([]),
});

export const StepSchema = z.object({
  id: IdSchema,
  name: z.string().min(1),
  actions: z.array(ActionSchema).min(1),
});

export const ComponentSchema = z.object({
  id: IdSchema,
  name: z.string().min(1),
  steps: z.array(StepSchema).min(1),
});

export const IngredientSchema = z.object({
  name: z.string().min(1),
  quantity: z.string().min(1),
});

export const RecipeSchema = z
  .object({
    schemaVersion: z.literal(1),
    slug: RecipeSlugSchema,
    name: z.string().min(1),
    description: z.string().min(1),
    servings: z.number().int().positive(),
    ingredients: z.array(IngredientSchema).min(1),
    components: z.array(ComponentSchema).min(1),
  })
  .superRefine((recipe, ctx) => {
    const componentIds = new Set<string>();
    const stepIds = new Set<string>();
    const actionIds = new Set<string>();
    const actionDeps = new Map<string, string[]>();
    const actionPaths = new Map<string, (string | number)[]>();

    recipe.components.forEach((component, componentIndex) => {
      const componentPath: (string | number)[] = [
        "components",
        componentIndex,
      ];

      if (componentIds.has(component.id)) {
        ctx.addIssue({
          code: "custom",
          message: `Duplicate component id "${component.id}".`,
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
            message: `Duplicate step id "${step.id}".`,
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
              message: `Duplicate action id "${action.id}".`,
              path: [...actionPath, "id"],
            });
          }
          actionIds.add(action.id);
          actionDeps.set(action.id, action.dependsOn);
          actionPaths.set(action.id, actionPath);

          const seenResources = new Set<string>();
          action.resources.forEach((demand, demandIndex) => {
            if (seenResources.has(demand.resource)) {
              ctx.addIssue({
                code: "custom",
                message: `Action "${action.id}" demands "${demand.resource}" more than once.`,
                path: [...actionPath, "resources", demandIndex],
              });
            }
            seenResources.add(demand.resource);
          });
        });
      });
    });

    for (const [actionId, deps] of actionDeps) {
      const actionPath = actionPaths.get(actionId) ?? [];

      deps.forEach((dep, depIndex) => {
        if (dep === actionId) {
          ctx.addIssue({
            code: "custom",
            message: `Action "${actionId}" cannot depend on itself.`,
            path: [...actionPath, "dependsOn", depIndex],
          });
          return;
        }

        if (!actionIds.has(dep)) {
          ctx.addIssue({
            code: "custom",
            message: `Action "${actionId}" depends on unknown action "${dep}".`,
            path: [...actionPath, "dependsOn", depIndex],
          });
        }
      });
    }

    const visited = new Set<string>();
    const visiting = new Set<string>();

    const visit = (actionId: string): void => {
      if (visited.has(actionId)) {
        return;
      }

      if (visiting.has(actionId)) {
        ctx.addIssue({
          code: "custom",
          message: `Dependency cycle includes action "${actionId}".`,
          path: actionPaths.get(actionId) ?? [],
        });
        return;
      }

      visiting.add(actionId);

      for (const dep of actionDeps.get(actionId) ?? []) {
        if (actionIds.has(dep)) {
          visit(dep);
        }
      }

      visiting.delete(actionId);
      visited.add(actionId);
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
