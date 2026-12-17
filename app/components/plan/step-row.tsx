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

function stepState(step: PlanStepView, expanded: boolean): string {
  if (step.complete) {
    return "complete";
  }

  if (step.active) {
    return expanded ? "activeExpanded" : "activeCollapsed";
  }

  if (step.running && !expanded) {
    return "activeCollapsed";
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

  return (
    <li
      data-step-row
      data-step-key={step.key}
      data-state={stepState(step, expanded)}
      className={`rounded-card bg-surface ${frameClass}`}
    >
      <button
        type="button"
        onClick={() => onToggle(step.key)}
        aria-expanded={expanded}
        aria-controls={expanded ? `step-actions-${step.number}` : undefined}
        className="flex w-full cursor-pointer items-center gap-3 rounded-control text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <span className="type-eyebrow shrink-0 text-ink-secondary">
          {step.number}
        </span>
        <span
          className={`type-label-md min-w-0 ${
            step.complete ? "text-ink-secondary" : "text-ink"
          }`}
        >
          {step.name}
        </span>
        <span className="type-body-sm ml-auto shrink-0 pl-3 leading-5 text-ink-secondary">
          {expanded ? "Hide" : "Details"}
        </span>
      </button>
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
      ) : null}
    </li>
  );
}
