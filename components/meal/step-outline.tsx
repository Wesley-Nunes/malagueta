import type { ReactElement } from "react";
import type { ResourceId, Step } from "@/domain/recipe/schema";

type StepOutlineProps = {
  steps: readonly Step[];
};

const RESOURCE_LABELS: Record<ResourceId, string> = {
  cook: "Hands-on",
  oven: "Oven",
  burner: "Burner",
  bowl: "Bowl",
};

export function StepOutline({ steps }: StepOutlineProps): ReactElement {
  return (
    <ol className="step-outline" aria-label="Steps">
      {steps.map((step, index) => (
        <li key={step.id} className="step-row">
          <span className="type-body-sm text-ink-secondary">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <p className="type-label-sm text-ink">{step.name}</p>
            <p className="type-body-sm text-ink-secondary">
              {stepMeta(step)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function stepMeta(step: Step): string {
  const resources = [
    ...new Set(
      step.actions.flatMap((action) =>
        action.resources.map((demand) => demand.resource),
      ),
    ),
  ].map((resource) => RESOURCE_LABELS[resource]);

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

  return [...resources, duration].join(" · ");
}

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
