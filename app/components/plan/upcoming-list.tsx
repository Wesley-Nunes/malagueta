import type { ReactElement } from "react";

import type { UpcomingAction } from "@/app/lib/plan-execution";

type UpcomingListProps = {
  items: readonly UpcomingAction[];
};

export function UpcomingList({ items }: UpcomingListProps): ReactElement {
  return (
    <ul className="flex flex-col gap-3" aria-label="Upcoming actions">
      {items.map((item) => (
        <li
          key={item.key}
          className="grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-x-2"
        >
          <span className="type-label-sm text-ink tabular-nums">
            {item.clockTime}
          </span>
          <span className="type-body-sm leading-4 text-ink">{item.name}</span>
          <span className="type-body-sm leading-4 text-right text-ink-secondary">
            {item.duration}
          </span>
        </li>
      ))}
    </ul>
  );
}
