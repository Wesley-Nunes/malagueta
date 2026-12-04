import type { Meal } from "../meal";
import type {
  Action,
  Recipe,
  ResourceDemand,
  ResourceId,
} from "../recipe/schema";
import { DEFAULT_CAPACITIES, type ResourceCapacities } from "./resources";

export type PlannedAction = {
  actionId: string;
  actionName: string;
  instruction: string;
  componentId: string;
  componentName: string;
  stepId: string;
  stepName: string;
  recipeSlug: string;
  durationMin: number;
  startMin: number;
  endMin: number;
  dependsOn: string[];
  resources: ResourceDemand[];
  order: number;
};

/**
 * Times are whole minutes since midnight. They may fall outside 0-1439 when a
 * plan starts on the previous day or the earliest serve time crosses midnight.
 */
export type Plan = {
  serveMin: number;
  startMin: number;
  spanMin: number;
  actions: PlannedAction[];
};

export type PlanStatus =
  | { status: "feasible"; plan: Plan }
  | { status: "infeasible"; plan: Plan; earliestServeMin: number };

type FlatAction = {
  action: Action;
  recipe: Recipe;
  componentId: string;
  componentName: string;
  stepId: string;
  stepName: string;
  order: number;
};

type TimeRange = {
  startMin: number;
  endMin: number;
};

type PlacedAction = TimeRange & {
  resources: ResourceDemand[];
};

function flattenMeal(meal: Meal): FlatAction[] {
  const flat: FlatAction[] = [];
  let order = 0;

  for (const recipe of meal.recipes) {
    for (const component of recipe.components) {
      for (const step of component.steps) {
        for (const action of step.actions) {
          flat.push({
            action,
            recipe,
            componentId: component.id,
            componentName: component.name,
            stepId: step.id,
            stepName: step.name,
            order,
          });
          order += 1;
        }
      }
    }
  }

  return flat;
}

function assertCapacities(
  flat: FlatAction[],
  capacities: ResourceCapacities,
): void {
  for (const { action } of flat) {
    for (const demand of action.resources) {
      const capacity = capacities[demand.resource];

      if (demand.units > capacity) {
        throw new Error(
          `Action "${action.id}" demands ${demand.units} unit(s) of "${demand.resource}", but the kitchen provides ${capacity}.`,
        );
      }
    }
  }
}

function topologicalOrder(flat: FlatAction[]): FlatAction[] {
  const byId = new Map(flat.map((item) => [item.action.id, item]));
  const remainingDependencies = new Map<string, number>();
  const dependents = new Map<string, string[]>();

  for (const item of flat) {
    remainingDependencies.set(
      item.action.id,
      item.action.dependsOn.length,
    );

    for (const dependency of item.action.dependsOn) {
      const list = dependents.get(dependency) ?? [];
      list.push(item.action.id);
      dependents.set(dependency, list);
    }
  }

  const ready = flat
    .filter((item) => remainingDependencies.get(item.action.id) === 0)
    .sort((a, b) => a.order - b.order);
  const ordered: FlatAction[] = [];

  while (ready.length > 0) {
    const item = ready.shift();

    if (!item) {
      break;
    }

    ordered.push(item);

    for (const dependentId of dependents.get(item.action.id) ?? []) {
      const remaining = (remainingDependencies.get(dependentId) ?? 0) - 1;
      remainingDependencies.set(dependentId, remaining);

      if (remaining === 0) {
        const dependent = byId.get(dependentId);

        if (dependent) {
          ready.push(dependent);
          ready.sort((a, b) => a.order - b.order);
        }
      }
    }
  }

  if (ordered.length !== flat.length) {
    throw new Error("Recipe contains a dependency cycle.");
  }

  return ordered;
}

function fits(
  placed: PlacedAction[],
  candidate: PlacedAction,
  capacities: ResourceCapacities,
): boolean {
  for (
    let minute = candidate.startMin;
    minute < candidate.endMin;
    minute += 1
  ) {
    const usage = new Map<ResourceId, number>();

    for (const demand of candidate.resources) {
      usage.set(
        demand.resource,
        (usage.get(demand.resource) ?? 0) + demand.units,
      );
    }

    for (const action of placed) {
      if (minute < action.startMin || minute >= action.endMin) {
        continue;
      }

      for (const demand of action.resources) {
        usage.set(
          demand.resource,
          (usage.get(demand.resource) ?? 0) + demand.units,
        );
      }
    }

    for (const [resource, units] of usage) {
      if (units > capacities[resource]) {
        return false;
      }
    }
  }

  return true;
}

function forwardSchedule(
  flat: FlatAction[],
  capacities: ResourceCapacities,
): Map<string, TimeRange> {
  const placed: PlacedAction[] = [];
  const times = new Map<string, TimeRange>();
  const endById = new Map<string, number>();

  for (const item of topologicalOrder(flat)) {
    const earliest = item.action.dependsOn.reduce(
      (latest, dependency) =>
        Math.max(latest, endById.get(dependency) ?? 0),
      0,
    );

    let startMin = earliest;

    while (
      !fits(
        placed,
        {
          startMin,
          endMin: startMin + item.action.durationMin,
          resources: item.action.resources,
        },
        capacities,
      )
    ) {
      startMin += 1;
    }

    const endMin = startMin + item.action.durationMin;
    placed.push({
      startMin,
      endMin,
      resources: item.action.resources,
    });
    times.set(item.action.id, { startMin, endMin });
    endById.set(item.action.id, endMin);
  }

  return times;
}

function backwardSchedule(
  flat: FlatAction[],
  capacities: ResourceCapacities,
  serveMin: number,
): Map<string, TimeRange> | null {
  const byId = new Map(flat.map((item) => [item.action.id, item]));
  const successors = new Map<string, string[]>();
  const remainingSuccessors = new Map<string, number>();

  for (const item of flat) {
    successors.set(item.action.id, []);
    remainingSuccessors.set(item.action.id, 0);
  }

  for (const item of flat) {
    for (const dependency of item.action.dependsOn) {
      const list = successors.get(dependency);

      if (list) {
        list.push(item.action.id);
      }

      remainingSuccessors.set(
        dependency,
        (remainingSuccessors.get(dependency) ?? 0) + 1,
      );
    }
  }

  const ready = flat
    .filter((item) => remainingSuccessors.get(item.action.id) === 0)
    .sort((a, b) => a.order - b.order);
  const placed: PlacedAction[] = [];
  const times = new Map<string, TimeRange>();
  const startById = new Map<string, number>();
  const totalDuration = flat.reduce(
    (sum, item) => sum + item.action.durationMin,
    0,
  );
  const lowerBound = serveMin - totalDuration;

  while (ready.length > 0) {
    const item = ready.shift();

    if (!item) {
      break;
    }

    const latestFinish = (successors.get(item.action.id) ?? []).reduce(
      (latest, successorId) =>
        Math.min(latest, startById.get(successorId) ?? serveMin),
      serveMin,
    );

    let startMin = latestFinish - item.action.durationMin;
    let placedOk = false;

    while (startMin >= lowerBound) {
      const candidate = {
        startMin,
        endMin: startMin + item.action.durationMin,
        resources: item.action.resources,
      };

      if (fits(placed, candidate, capacities)) {
        placedOk = true;
        break;
      }

      startMin -= 1;
    }

    if (!placedOk) {
      return null;
    }

    const endMin = startMin + item.action.durationMin;
    placed.push({
      startMin,
      endMin,
      resources: item.action.resources,
    });
    times.set(item.action.id, { startMin, endMin });
    startById.set(item.action.id, startMin);

    for (const dependency of item.action.dependsOn) {
      const remaining =
        (remainingSuccessors.get(dependency) ?? 0) - 1;
      remainingSuccessors.set(dependency, remaining);

      if (remaining === 0) {
        const predecessor = byId.get(dependency);

        if (predecessor) {
          ready.push(predecessor);
          ready.sort((a, b) => a.order - b.order);
        }
      }
    }
  }

  return times.size === flat.length ? times : null;
}

function shiftForward(
  times: Map<string, TimeRange>,
  serveMin: number,
): Map<string, TimeRange> {
  let makespan = 0;

  for (const time of times.values()) {
    makespan = Math.max(makespan, time.endMin);
  }

  const shift = serveMin - makespan;
  const shifted = new Map<string, TimeRange>();

  for (const [actionId, time] of times) {
    shifted.set(actionId, {
      startMin: time.startMin + shift,
      endMin: time.endMin + shift,
    });
  }

  return shifted;
}

export function buildPlan(
  meal: Meal,
  serveMin: number,
  capacities: ResourceCapacities = DEFAULT_CAPACITIES,
): Plan {
  if (!Number.isInteger(serveMin)) {
    throw new Error("Serve time must be a whole number of minutes.");
  }

  const flat = flattenMeal(meal);

  if (flat.length === 0) {
    throw new Error("A meal needs at least one action.");
  }

  assertCapacities(flat, capacities);

  const backward = backwardSchedule(flat, capacities, serveMin);
  const times =
    backward ?? shiftForward(forwardSchedule(flat, capacities), serveMin);

  const actions = flat.map((item): PlannedAction => {
    const time = times.get(item.action.id);

    if (!time) {
      throw new Error(`Action "${item.action.id}" was not planned.`);
    }

    return {
      actionId: item.action.id,
      actionName: item.action.name,
      instruction: item.action.instruction,
      componentId: item.componentId,
      componentName: item.componentName,
      stepId: item.stepId,
      stepName: item.stepName,
      recipeSlug: item.recipe.slug,
      durationMin: item.action.durationMin,
      startMin: time.startMin,
      endMin: time.endMin,
      dependsOn: item.action.dependsOn,
      resources: item.action.resources,
      order: item.order,
    };
  });

  actions.sort((a, b) => a.startMin - b.startMin || a.order - b.order);

  const startMin = actions.reduce(
    (earliest, action) => Math.min(earliest, action.startMin),
    Number.POSITIVE_INFINITY,
  );

  return {
    serveMin,
    startMin,
    spanMin: serveMin - startMin,
    actions,
  };
}

export function assessPlan(plan: Plan, nowMin: number): PlanStatus {
  if (plan.startMin >= nowMin) {
    return { status: "feasible", plan };
  }

  return {
    status: "infeasible",
    plan,
    earliestServeMin: nowMin + plan.spanMin,
  };
}

export function planMeal(
  meal: Meal,
  serveMin: number,
  nowMin: number,
  capacities: ResourceCapacities = DEFAULT_CAPACITIES,
): PlanStatus {
  return assessPlan(buildPlan(meal, serveMin, capacities), nowMin);
}
