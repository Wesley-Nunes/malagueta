import {
  RESOURCE_CAPACITY,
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

type Placement = {
  start: Date;
  end: Date;
};

type ActionLocation = {
  action: Action;
  component: Component;
  step: Step;
};

type ActionNode = {
  location: ActionLocation;
  dependencies: ActionNode[];
  dependents: ActionNode[];
  unplacedDependents: number;
  placement?: Placement;
};

function collectNodes(recipe: Recipe): ActionNode[] {
  const nodes: ActionNode[] = [];

  for (const component of recipe.components) {
    for (const step of component.steps) {
      for (const action of step.actions) {
        nodes.push({
          location: { action, component, step },
          dependencies: [],
          dependents: [],
          unplacedDependents: 0,
        });
      }
    }
  }

  return nodes;
}

function linkDependencies(nodes: ActionNode[]): void {
  const nodesById = new Map(
    nodes.map((node) => [node.location.action.id, node]),
  );

  for (const node of nodes) {
    for (const dependencyId of new Set(node.location.action.dependsOn)) {
      const dependency = nodesById.get(dependencyId);

      if (dependency === undefined) {
        continue;
      }

      node.dependencies.push(dependency);
      dependency.dependents.push(node);
      dependency.unplacedDependents += 1;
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
  nodes: ActionNode[],
  startMs: number,
  endMs: number,
  capacities: ResourceCapacities,
): boolean {
  for (const demand of action.resources) {
    let used = 0;

    for (const node of nodes) {
      const placement = node.placement;

      if (placement === undefined || !overlaps(placement, startMs, endMs)) {
        continue;
      }

      const placedDemand = node.location.action.resources.find(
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
  nodes: ActionNode[],
  capacities: ResourceCapacities,
): void {
  for (const node of nodes) {
    for (const demand of node.location.action.resources) {
      const capacity = capacities[demand.resource];

      if (demand.units > capacity) {
        throw new Error(
          resourceCapacityError(node.location.action.id, demand, capacity),
        );
      }
    }
  }
}

function latestEndFor(node: ActionNode, serveTime: Date): number {
  let latestEnd = serveTime.getTime();

  for (const dependent of node.dependents) {
    const placement = dependent.placement;

    if (placement !== undefined) {
      latestEnd = Math.min(latestEnd, placement.start.getTime());
    }
  }

  return latestEnd;
}

/**
 * Builds a plan by placing every action backwards from the serve time.
 *
 * An action with no unplaced dependents is placed first among those eligible,
 * in recipe declaration order. It ends no later than the earliest start among
 * its dependents and slides earlier until its resources have capacity, so
 * dependencies always win over resource packing. The ordering is stable, which
 * makes the plan deterministic.
 *
 * Throws when an action demands more units than the supplied capacities, which
 * a validated recipe cannot do with the kitchen capacities it was validated
 * against. An infeasible serve time is a typed result, not an error.
 */
export function generatePlan(input: GeneratePlanInput): PlanResult {
  const { recipe, serveTime, capacities = RESOURCE_CAPACITY } = input;
  const nodes = collectNodes(recipe);

  linkDependencies(nodes);
  assertDemandsFit(nodes, capacities);

  const unplaced = new Set(nodes);

  while (unplaced.size > 0) {
    const node = nodes.find(
      (candidate) =>
        unplaced.has(candidate) && candidate.unplacedDependents === 0,
    );

    if (node === undefined) {
      throw new Error(
        "The recipe contains a dependency cycle, so no plan can be generated.",
      );
    }

    const durationMs = node.location.action.durationMin * MINUTE_MS;
    let startMs = latestEndFor(node, serveTime) - durationMs;
    let endMs = startMs + durationMs;

    while (
      !hasCapacity(node.location.action, nodes, startMs, endMs, capacities)
    ) {
      startMs -= MINUTE_MS;
      endMs = startMs + durationMs;
    }

    node.placement = { start: new Date(startMs), end: new Date(endMs) };

    for (const dependency of node.dependencies) {
      dependency.unplacedDependents -= 1;
    }

    unplaced.delete(node);
  }

  const entries = nodes.map((node): PlanEntry => {
    const { action, component, step } = node.location;
    const placement = node.placement;

    if (placement === undefined) {
      throw new Error(`Action "${action.id}" was not placed.`);
    }

    return {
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
