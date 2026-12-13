import {
  RESOURCE_CAPACITY,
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
  recipe: Recipe;
  serveTime: Date;
  now: Date;
  capacities?: ResourceCapacities;
};

type ActionLocation = {
  action: Action;
  component: Component;
  step: Step;
  order: number;
};

type Placement = {
  start: Date;
  end: Date;
};

function overlaps(
  placement: Placement,
  start: number,
  end: number,
): boolean {
  return placement.start.getTime() < end && start < placement.end.getTime();
}

function hasCapacity(
  action: Action,
  locations: Map<string, ActionLocation>,
  placements: Map<string, Placement>,
  start: number,
  end: number,
  capacities: ResourceCapacities,
): boolean {
  for (const demand of action.resources) {
    let used = 0;

    for (const [placedId, placement] of placements) {
      if (!overlaps(placement, start, end)) {
        continue;
      }

      const placedAction = locations.get(placedId)?.action;
      const placedDemand = placedAction?.resources.find(
        (candidate) => candidate.resource === demand.resource,
      );

      if (placedDemand !== undefined) {
        used += placedDemand.units;
      }
    }

    if (used + demand.units > capacities[demand.resource]) {
      return false;
    }
  }

  return true;
}

function assertDemandsFit(
  locations: Map<string, ActionLocation>,
  order: string[],
  capacities: ResourceCapacities,
): void {
  for (const actionId of order) {
    const action = locations.get(actionId)?.action;

    if (action === undefined) {
      continue;
    }

    for (const demand of action.resources) {
      const capacity = capacities[demand.resource];

      if (demand.units > capacity) {
        throw new Error(
          `Action "${action.id}" demands ${demand.units} units of "${demand.resource}", but the kitchen provides ${capacity}. Reduce the demand or split the action.`,
        );
      }
    }
  }
}

function collectActions(recipe: Recipe): {
  locations: Map<string, ActionLocation>;
  order: string[];
} {
  const locations = new Map<string, ActionLocation>();
  const order: string[] = [];

  for (const component of recipe.components) {
    for (const step of component.steps) {
      for (const action of step.actions) {
        locations.set(action.id, {
          action,
          component,
          step,
          order: order.length,
        });
        order.push(action.id);
      }
    }
  }

  return { locations, order };
}

/**
 * Builds a plan by placing every action backwards from the serve time.
 *
 * Dependents are placed before the actions they depend on, so an action ends
 * no later than the earliest start among its dependents. Among placed
 * actions, declaration order breaks ties, which keeps the plan deterministic.
 */
export function generatePlan(input: GeneratePlanInput): PlanResult {
  const { recipe, serveTime, capacities = RESOURCE_CAPACITY } = input;
  const { locations, order } = collectActions(recipe);

  assertDemandsFit(locations, order, capacities);

  const dependents = new Map<string, Set<string>>();
  const pendingDependents = new Map<string, number>();

  for (const actionId of order) {
    dependents.set(actionId, new Set());
    pendingDependents.set(actionId, 0);
  }

  for (const actionId of order) {
    const action = locations.get(actionId)?.action;

    if (action === undefined) {
      continue;
    }

    for (const dependencyId of new Set(action.dependsOn)) {
      dependents.get(dependencyId)?.add(actionId);
      pendingDependents.set(
        dependencyId,
        (pendingDependents.get(dependencyId) ?? 0) + 1,
      );
    }
  }

  const placements = new Map<string, Placement>();
  const ready = order.filter(
    (actionId) => (pendingDependents.get(actionId) ?? 0) === 0,
  );

  while (ready.length > 0) {
    ready.sort(
      (left, right) =>
        (locations.get(left)?.order ?? 0) - (locations.get(right)?.order ?? 0),
    );

    const actionId = ready.shift();

    if (actionId === undefined) {
      break;
    }

    const location = locations.get(actionId);

    if (location === undefined) {
      continue;
    }

    let latestEnd = serveTime.getTime();

    for (const dependentId of dependents.get(actionId) ?? []) {
      const dependent = placements.get(dependentId);

      if (dependent !== undefined) {
        latestEnd = Math.min(latestEnd, dependent.start.getTime());
      }
    }

    const durationMs = location.action.durationMin * MINUTE_MS;
    let start = latestEnd - durationMs;
    let end = start + durationMs;

    while (
      !hasCapacity(
        location.action,
        locations,
        placements,
        start,
        end,
        capacities,
      )
    ) {
      start -= MINUTE_MS;
      end = start + durationMs;
    }

    placements.set(actionId, {
      start: new Date(start),
      end: new Date(end),
    });

    for (const dependencyId of new Set(location.action.dependsOn)) {
      const remaining = (pendingDependents.get(dependencyId) ?? 1) - 1;
      pendingDependents.set(dependencyId, remaining);

      if (remaining === 0) {
        ready.push(dependencyId);
      }
    }
  }

  const entries = order.map((actionId): PlanEntry => {
    const location = locations.get(actionId);
    const placement = placements.get(actionId);

    if (location === undefined || placement === undefined) {
      throw new Error(`Action "${actionId}" was not placed.`);
    }

    return {
      actionId,
      actionName: location.action.name,
      instruction: location.action.instruction,
      componentId: location.component.id,
      componentName: location.component.name,
      stepId: location.step.id,
      stepName: location.step.name,
      start: placement.start,
      end: placement.end,
      durationMin: location.action.durationMin,
      durationKind: location.action.durationKind,
      ...(location.action.doneWhen !== undefined
        ? { doneWhen: location.action.doneWhen }
        : {}),
      dependsOn: [...location.action.dependsOn],
      resources: location.action.resources.map((demand) => ({
        resource: demand.resource,
        units: demand.units,
      })),
    };
  });

  const start = new Date(
    Math.min(...entries.map((entry) => entry.start.getTime())),
  );

  if (start.getTime() < input.now.getTime()) {
    const delayMs = input.now.getTime() - start.getTime();
    const earliestMs =
      Math.ceil((serveTime.getTime() + delayMs) / MINUTE_MS) * MINUTE_MS;

    return {
      feasible: false,
      earliestServeTime: new Date(earliestMs),
    };
  }

  return {
    feasible: true,
    plan: { serveTime, start, entries },
  };
}
