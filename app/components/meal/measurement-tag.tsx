import type { ReactElement } from "react";

import type { MeasurementSystem } from "@/domain/recipe/schema";

type MeasurementTagProps = {
  system: MeasurementSystem;
};

export function MeasurementTag({ system }: MeasurementTagProps): ReactElement {
  return (
    <span className="type-label-sm inline-flex h-[var(--size-tag-height)] shrink-0 items-center rounded-pill bg-inset px-2 py-1 text-ink-secondary">
      {system === "metric" ? "Metric" : "Imperial"}
    </span>
  );
}
