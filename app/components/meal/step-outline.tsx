import type { ReactElement } from "react";

import { formatStepMeta } from "@/app/lib/step-meta";

import type { Step } from "@/domain/recipe/schema";

type StepOutlineProps = {
  steps: readonly Step[];
};

export function StepOutline({ steps }: StepOutlineProps): ReactElement {
  return (
    <ol className="flex flex-col gap-2" aria-label="Steps">
      {steps.map((step, index) => (
        <li
          key={step.id}
          className="grid grid-cols-[var(--size-numeric-column)_1fr] items-center gap-x-2"
        >
          <span className="type-body-sm text-ink-secondary">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <p className="type-label-sm text-ink">{step.name}</p>
            <p className="type-body-sm text-ink-secondary">
              {formatStepMeta(step)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
