import type { ReactElement } from "react";

import { ActionRow } from "./action-row";

import type { PlanStepView } from "@/app/lib/plan-execution";

type StepRowProps = {
  step: PlanStepView;
};

// The recipe schema has no step description yet; this is the approved prose
// placeholder from the plan page spec.
const STEP_DESCRIPTION =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.";

function stepState(step: PlanStepView): string {
  if (step.complete) {
    return "complete";
  }

  if (step.active) {
    return step.expanded ? "activeExpanded" : "activeCollapsed";
  }

  return step.expanded ? "expanded" : "collapsed";
}

export function StepRow({ step }: StepRowProps): ReactElement {
  const frameClass = step.active
    ? "border-2 border-now p-[14px]"
    : "border border-border-subtle p-[15px]";

  return (
    <li
      data-step-row
      data-state={stepState(step)}
      className={`rounded-card bg-surface ${frameClass}`}
    >
      <div className="flex items-center gap-3">
        <span className="type-eyebrow shrink-0 text-ink-secondary">
          {step.number}
        </span>
        <h3
          className={`type-label-md min-w-0 ${
            step.complete ? "text-ink-secondary" : "text-ink"
          }`}
        >
          {step.name}
        </h3>
        <button
          type="button"
          disabled
          className="type-body-sm ml-auto shrink-0 cursor-default pl-3 leading-5 text-ink-secondary disabled:pointer-events-none"
        >
          {step.expanded ? "Hide" : "Details"}
        </button>
      </div>
      <p
        className={`type-body-sm mt-2 ${
          step.metaTone === "urgent"
            ? "text-urgent"
            : "text-ink-secondary"
        }`}
      >
        {step.meta}
      </p>
      {step.expanded ? (
        <>
          {step.showDescription ? (
            <p className="type-body-md mt-2 hidden text-ink-secondary tablet:block">
              {STEP_DESCRIPTION}
            </p>
          ) : null}
          <ol
            className="mt-2 flex flex-col gap-2"
            aria-label={`${step.name} actions`}
          >
            {step.actions.map((action) => (
              <ActionRow key={action.key} action={action} />
            ))}
          </ol>
        </>
      ) : null}
    </li>
  );
}
