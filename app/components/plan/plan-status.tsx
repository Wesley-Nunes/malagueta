import type { ReactElement } from "react";

type PlanStatusProps = {
  state: PlanStatusState;
  startTime: string;
};

export type PlanStatusState =
  | "beforeStart"
  | "inProgress"
  | "behindSchedule"
  | "complete";

const STATUS_PRESENTATION: Record<
  PlanStatusState,
  { label: string; dotClass: string }
> = {
  beforeStart: {
    label: "Starts",
    dotClass: "bg-ink-secondary",
  },
  inProgress: {
    label: "In progress",
    dotClass: "bg-positive",
  },
  behindSchedule: {
    label: "Behind schedule",
    dotClass: "bg-urgent",
  },
  complete: {
    label: "Complete",
    dotClass: "bg-positive",
  },
};

export function PlanStatus({
  state,
  startTime,
}: PlanStatusProps): ReactElement {
  const presentation = STATUS_PRESENTATION[state];
  const label =
    state === "beforeStart"
      ? `${presentation.label} ${startTime}`
      : presentation.label;

  return (
    <span className="inline-flex h-[var(--size-status-height)] items-center gap-2 rounded-pill bg-inset px-3 py-1">
      <span
        aria-hidden="true"
        className={`h-[var(--size-indicator-dot)] w-[var(--size-indicator-dot)] rounded-full ${presentation.dotClass}`}
      />
      <span className="type-label-sm text-ink">{label}</span>
    </span>
  );
}
