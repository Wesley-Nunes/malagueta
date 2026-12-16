import type { ReactElement } from "react";

type PlanStatusProps = {
  state: PlanStatusState;
  startTime: string;
};

export type PlanStatusState = "beforeStart" | "inProgress";

export function PlanStatus({
  state,
  startTime,
}: PlanStatusProps): ReactElement {
  const label =
    state === "beforeStart" ? `Starts ${startTime}` : "In progress";
  const dotClass =
    state === "beforeStart" ? "bg-ink-secondary" : "bg-positive";

  return (
    <span className="inline-flex h-[var(--size-status-height)] items-center gap-2 rounded-pill bg-inset px-3 py-1">
      <span
        aria-hidden="true"
        className={`h-[var(--size-indicator-dot)] w-[var(--size-indicator-dot)] rounded-full ${dotClass}`}
      />
      <span className="type-label-sm text-ink-secondary">{label}</span>
    </span>
  );
}
