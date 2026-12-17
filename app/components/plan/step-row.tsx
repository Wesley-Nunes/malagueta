import type { ReactElement } from "react";

import { ActionRow } from "./action-row";

import type { PlanStepView } from "@/app/lib/plan-execution";

type StepRowProps = {
  step: PlanStepView;
  expanded: boolean;
  disabled: boolean;
  onToggle: (key: string) => void;
  onToggleAction: (key: string, checked: boolean) => void;
};

// The recipe schema has no step description yet; this is the approved prose
// placeholder from the plan page spec.
const STEP_DESCRIPTION =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.";

function stepState(step: PlanStepView, expanded: boolean): string {
  if (step.complete) {
    return "complete";
  }

  if (step.active) {
    return expanded ? "activeExpanded" : "activeCollapsed";
  }

  return expanded ? "expanded" : "collapsed";
}

export function StepRow({
  step,
  expanded,
  disabled,
  onToggle,
  onToggleAction,
}: StepRowProps): ReactElement {
  const frameClass = step.active
    ? "border-2 border-now p-[14px]"
    : "border border-border-subtle p-[15px]";
  const showDescription =
    expanded && (step.active ? step.showDescription : true);

  return (
    <li
      data-step-row
      data-step-key={step.key}
      data-state={stepState(step, expanded)}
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
          onClick={() => onToggle(step.key)}
          aria-expanded={expanded}
          aria-controls={
            expanded ? `step-actions-${step.number}` : undefined
          }
          className="type-body-sm ml-auto shrink-0 cursor-pointer pl-3 leading-5 text-ink-secondary"
        >
          {expanded ? "Hide" : "Details"}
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
      {expanded ? (
        <>
          {showDescription ? (
            <p className="type-body-md mt-2 hidden text-ink-secondary tablet:block">
              {STEP_DESCRIPTION}
            </p>
          ) : null}
          <ol
            id={`step-actions-${step.number}`}
            className="mt-2 flex flex-col gap-2"
            aria-label={`${step.name} actions`}
          >
            {step.actions.map((action) => (
              <ActionRow
                key={action.key}
                action={action}
                disabled={disabled}
                onToggleAction={onToggleAction}
              />
            ))}
          </ol>
        </>
      ) : null}
    </li>
  );
}
