import type { ReactElement } from "react";

import { UpcomingList } from "./upcoming-list";

import type { NowFullView } from "@/app/lib/plan-execution";

type NowPanelFullProps = {
  view: NowFullView;
};

const EYEBROW_TONE_CLASS: Record<NowFullView["state"], string> = {
  waiting: "text-ink-secondary",
  active: "text-urgent",
  overdue: "text-urgent",
  checkDoneness: "text-ink-secondary",
  complete: "text-ink-secondary",
};

export function NowPanelFull({ view }: NowPanelFullProps): ReactElement {
  return (
    <aside
      aria-label="Now"
      data-now-panel="full"
      data-state={view.state}
      className="rounded-card border border-border-subtle bg-surface p-4 shadow-now-panel"
    >
      <p className={`type-eyebrow ${EYEBROW_TONE_CLASS[view.state]}`}>
        {view.eyebrow}
      </p>

      {view.state === "complete" ? (
        <>
          <h2 className="type-h2 mt-3 text-ink">{view.title}</h2>
          {view.meta === null ? null : (
            <p className="type-body-md mt-2 text-ink-secondary">{view.meta}</p>
          )}
          <hr className="mt-3 border-border-subtle" />
          {view.note === null ? null : (
            <p className="type-body-sm mt-3 text-ink-secondary">{view.note}</p>
          )}
        </>
      ) : (
        <>
          <div className="mt-3 flex items-center justify-between gap-1">
            <p className="type-label-md min-w-0 text-ink">{view.title}</p>
            {view.timer === null ? null : (
              <p className="type-timer shrink-0 text-ink">{view.timer}</p>
            )}
          </div>
          {view.meta === null ? null : (
            <p
              className={`type-body-sm ${
                view.timer === null ? "mt-3" : "mt-1"
              } text-ink-secondary`}
            >
              {view.meta}
            </p>
          )}
          {view.instruction === null ? null : (
            <p className="type-body-md mt-1.5 text-ink">{view.instruction}</p>
          )}
          <hr className="mt-3 border-border-subtle" />
          <p className="type-eyebrow mt-3 text-ink-secondary">UPCOMING</p>
          <div className="mt-3.5">
            <UpcomingList items={view.upcoming} />
          </div>
        </>
      )}
    </aside>
  );
}
