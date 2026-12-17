import type { ReactElement } from "react";

import type { PlanDetailRow } from "@/app/lib/plan-execution";

type PlanDetailsProps = {
  rows: readonly PlanDetailRow[];
};

export function PlanDetails({ rows }: PlanDetailsProps): ReactElement {
  return (
    <>
      <hr className="mt-4 border-border-subtle" />
      <p className="type-eyebrow mt-4 text-ink-secondary">PLAN DETAILS</p>
      <dl className="mt-3 flex flex-col gap-2">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3">
            <dt className="type-body-sm text-ink-secondary">{row.label}</dt>
            <dd className="type-body-sm text-right text-ink">{row.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
