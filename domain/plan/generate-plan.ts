import {
  resourceCapacityError,
  type Action,
  type Component,
  type DurationKind,
  type Recipe,
  type ResourceDemand,
  type ResourceId,
  type Step,
} from "../recipe/schema";

const MINUTE_MS = 60_000;

export type ResourceCapacities = Record<ResourceId, number>;

export type PlanEntry = {
  recipeSlug: string;
  recipeName: string;
  actionId: string;
  actionName: string;
  instruction: string;
  componentId: string;
  componentName: string;
  stepId: string;
  stepName: string;
  start: Date;
  end: Date;
  durationMin: number;
  durationKind: DurationKind;
  doneWhen?: string;
  dependsOn: string[];
  resources: ResourceDemand[];
};

export type Plan = {
  serveTime: Date;
  start: Date;
  entries: PlanEntry[];
};

export type PlanResult =
  | { feasible: true; plan: Plan }
  | { feasible: false; earliestServeTime: Date };

export type GeneratePlanInput = {
  recipes: Recipe[];
  serveTime: Date;
  now: Date;
  capacities: ResourceCapacities;
};

type ActionLocation = {
  recipe: Recipe;
  action: Action;
  component: Component;
  step: Step;
};

/**
 * Actions indexed once for the whole meal. Dependencies and dependents are
 * index lists, so ids stay scoped to their recipe and the graph holds no
 * duplicated lookups.
 */
type MealGraph = {
  locations: ActionLocation[];
  dependencies: number[][];
  dependents: number[][];
};

type Placement = {
  start: Date;
  end: Date;
};

function buildGraph(recipes: readonly Recipe[]): MealGraph {
  const locations: ActionLocation[] = [];
  const dependencies: number[][] = [];

  for (const recipe of recipes) {
    const indexById = new Map<string, number>();
    const recipeLocations: ActionLocation[] = [];

    for (const component of recipe.components) {
      for (const step of component.steps) {
        for (const action of step.actions) {
          indexById.set(action.id, recipeLocations.length);
          recipeLocations.push({ recipe, action, component, step });
        }
      }
    }

    const offset = locations.length;

    for (const location of recipeLocations) {
      // Action ids are unique within a recipe, so dependencies resolve through
      // the recipe's own index and never leak into another recipe.
      dependencies.push(
        [...new Set(location.action.dependsOn)].flatMap((dependencyId) => {
          const dependencyIndex = indexById.get(dependencyId);

          return dependencyIndex === undefined
            ? []
            : [offset + dependencyIndex];
        }),
      );
    }

    locations.push(...recipeLocations);
  }

  const dependents = locations.map(() => [] as number[]);

  dependencies.forEach((dependencyIndices, index) => {
    for (const dependencyIndex of dependencyIndices) {
      dependents[dependencyIndex]?.push(index);
    }
  });

  return { locations, dependencies, dependents };
}

/**
 * Orders actions so every dependent comes before the actions it depends on,
 * preferring recipe and declaration order among eligible actions. A cycle
 * leaves no eligible action, so ordering is also where a cyclic meal is
 * rejected.
 */
function orderIndices(graph: MealGraph): number[] {
  const { locations, dependencies, dependents } = graph;
  const remainingDependents = dependents.map((list) => list.length);
  const placed = new Set<number>();
  const ordered: number[] = [];

  while (ordered.length < locations.length) {
    const next = locations.findIndex(
      (_, index) => !placed.has(index) && remainingDependents[index] === 0,
    );

    if (next === -1) {
      throw new Error(
        "The meal contains a dependency cycle, so no plan can be generated.",
      );
    }

    placed.add(next);
    ordered.push(next);

    for (const dependencyIndex of dependencies[next] ?? []) {
      remainingDependents[dependencyIndex] =
        (remainingDependents[dependencyIndex] ?? 0) - 1;
    }
  }

  return ordered;
}

function assertDemandsFit(
  locations: readonly ActionLocation[],
  capacities: ResourceCapacities,
): void {
  for (const location of locations) {
    for (const demand of location.action.resources) {
      const capacity = capacities[demand.resource];

      if (demand.units > capacity) {
        throw new Error(
          resourceCapacityError(location.action.id, demand, capacity),
        );
      }
    }
  }
}

function overlaps(
  placement: Placement,
  startMs: number,
  endMs: number,
): boolean {
  return placement.start.getTime() < endMs && startMs < placement.end.getTime();
}

function hasCapacity(
  action: Action,
  locations: readonly ActionLocation[],
  placements: readonly (Placement | undefined)[],
  startMs: number,
  endMs: number,
  capacities: ResourceCapacities,
): boolean {
  for (const demand of action.resources) {
    let used = 0;

    placements.forEach((placement, index) => {
      if (placement === undefined || !overlaps(placement, startMs, endMs)) {
        return;
      }

      const placedDemand = locations[index]?.action.resources.find(
        (candidate) => candidate.resource === demand.resource,
      );

      if (placedDemand !== undefined) {
        used += placedDemand.units;
      }
    });

    if (used + demand.units > capacities[demand.resource]) {
      return false;
    }
  }

  return true;
}

/**
 * Places actions in the order produced by `orderIndices`, right-justified
 * against the serve time. Dependents are already placed, so an action can
 * never end after the earliest start among them. A blocked resource pushes
 * the whole interval earlier, which is why dependencies win over packing.
 */
function placeActions(
  graph: MealGraph,
  order: readonly number[],
  serveTime: Date,
  capacities: ResourceCapacities,
): Placement[] {
  const { locations, dependents } = graph;
  const placements: (Placement | undefined)[] = locations.map(() => undefined);

  for (const index of order) {
    const location = locations[index];

    if (location === undefined) {
      throw new Error(`No action exists at index ${index}.`);
    }

    let latestEnd = serveTime.getTime();

    for (const dependentIndex of dependents[index] ?? []) {
      const dependent = placements[dependentIndex];

      if (dependent !== undefined) {
        latestEnd = Math.min(latestEnd, dependent.start.getTime());
      }
    }

    const durationMs = location.action.durationMin * MINUTE_MS;
    let startMs = latestEnd - durationMs;
    let endMs = startMs + durationMs;

    while (
      !hasCapacity(
        location.action,
        locations,
        placements,
        startMs,
        endMs,
        capacities,
      )
    ) {
      startMs -= MINUTE_MS;
      endMs = startMs + durationMs;
    }

    placements[index] = { start: new Date(startMs), end: new Date(endMs) };
  }

  return placements.map((placement, index) => {
    if (placement === undefined) {
      throw new Error(`Action "${locations[index]?.action.id ?? index}" was not placed.`);
    }

    return placement;
  });
}

function toEntry(location: ActionLocation, placement: Placement): PlanEntry {
  const { recipe, action, component, step } = location;

  return {
    recipeSlug: recipe.slug,
    recipeName: recipe.name,
    actionId: action.id,
    actionName: action.name,
    instruction: action.instruction,
    componentId: component.id,
    componentName: component.name,
    stepId: step.id,
    stepName: step.name,
    start: placement.start,
    end: placement.end,
    durationMin: action.durationMin,
    durationKind: action.durationKind,
    ...(action.doneWhen !== undefined ? { doneWhen: action.doneWhen } : {}),
    dependsOn: [...action.dependsOn],
    resources: action.resources.map((demand) => ({
      resource: demand.resource,
      units: demand.units,
    })),
  };
}

/**
 * Builds a deterministic plan for a meal of one or more recipes by placing
 * every action backwards from the serve time. All recipes share the kitchen
 * capacities; dependencies stay within the recipe that declares them.
 *
 * Neither the input nor any intermediate graph is mutated. Ordering and cycle
 * rejection live in `orderIndices`; demand rejection lives in
 * `assertDemandsFit`; placement lives in `placeActions`.
 *
 * Throws when an action demands more units than the supplied capacities, which
 * a validated recipe cannot do with the capacities it was validated against,
 * or when the meal contains a dependency cycle. An infeasible serve time is a
 * typed result, not an error.
 */
export function generatePlan(input: GeneratePlanInput): PlanResult {
  const { recipes, serveTime, capacities } = input;
  const graph = buildGraph(recipes);

  assertDemandsFit(graph.locations, capacities);

  const order = orderIndices(graph);
  const placements = placeActions(graph, order, serveTime, capacities);

  const entries = graph.locations.map((location, index): PlanEntry => {
    const placement = placements[index];

    if (placement === undefined) {
      throw new Error(`Action "${location.action.id}" was not placed.`);
    }

    return toEntry(location, placement);
  });

  const start = new Date(
    Math.min(...entries.map((entry) => entry.start.getTime())),
  );

  if (start.getTime() < input.now.getTime()) {
    const delayMs = input.now.getTime() - start.getTime();

    return {
      feasible: false,
      earliestServeTime: new Date(serveTime.getTime() + delayMs),
    };
  }

  return {
    feasible: true,
    plan: { serveTime, start, entries },
  };
}
