import type { ResourceId, Step } from "@/domain/recipe/schema";

type ResourceLabels = Record<ResourceId, string>;

const RESOURCE_LABELS: ResourceLabels = {
  cook: "Hands-on",
  oven: "Oven",
  burner: "Burner",
  bowl: "Bowl",
};

function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  return remainder === 0
    ? `${hours} h`
    : `${hours} h ${remainder} min`;
}

function stepResources(step: Step): string[] {
  return [
    ...new Set(
      step.actions.flatMap((action) =>
        action.resources.map((demand) => demand.resource),
      ),
    ),
  ].map((resource) => RESOURCE_LABELS[resource]);
}

export function formatStepMeta(step: Step): string {
  const minutes = step.actions.reduce(
    (total, action) => total + action.durationMin,
    0,
  );
  const estimated = step.actions.some(
    (action) => action.durationKind === "estimate",
  );
  const duration = estimated
    ? `About ${formatDuration(minutes)}`
    : formatDuration(minutes);

  return [...stepResources(step), duration].join(" · ");
}
