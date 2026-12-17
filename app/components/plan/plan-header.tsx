import type { ReactElement, ReactNode } from "react";

import { PlanStatus, type PlanStatusState } from "./plan-status";

import { countLabel } from "@/app/lib/count-label";

type PlanHeaderProps = {
  recipeName: string;
  serveTime: string;
  servings: number;
  stepCount: number;
  status: { state: PlanStatusState; startTime: string } | null;
  action?: ReactNode;
};

export function PlanHeader({
  recipeName,
  serveTime,
  servings,
  stepCount,
  status,
  action,
}: PlanHeaderProps): ReactElement {
  return (
    <header className="flex items-start justify-between gap-6">
      <div className="min-w-0 flex-1">
        <div className="flex min-h-[var(--size-status-height)] items-center gap-3">
          <p className="type-eyebrow text-ink-secondary">PLAN</p>
          {status === null ? null : (
            <PlanStatus state={status.state} startTime={status.startTime} />
          )}
        </div>
        <h1 className="type-h1 mb-0 mt-1 text-ink tablet:type-display-sm desktop:type-display-lg tablet:mt-0.5">
          {recipeName}
        </h1>
        <p className="type-body-sm mt-2 text-ink-secondary tablet:mt-1.5 desktop:mt-4">
          {`Serve ${serveTime} · ${countLabel(servings, "serving")} · ${countLabel(
            stepCount,
            "step",
          )}`}
        </p>
      </div>
      {action === undefined ? null : (
        <div className="hidden shrink-0 pt-[30px] pr-[11px] desktop:block">{action}</div>
      )}
    </header>
  );
}
