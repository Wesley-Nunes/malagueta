import type { ReactElement } from "react";

import Link from "next/link";

import type { NowCompactView } from "@/app/lib/plan-execution";

type NowPanelCompactProps = {
  view: NowCompactView;
  slug: string;
  targetStepKey: string | null;
  onOpenStep: (key: string) => void;
};

const STATE_VERTICAL_CLASS: Record<NowCompactView["state"], string> = {
  waiting: "gap-1 pb-[11px] pt-[15px]",
  active: "gap-1 py-[15px]",
  overdue: "gap-1 py-[15px]",
  checkDoneness: "gap-1 py-[15px]",
  complete: "gap-1 pb-[11px] pt-[15px]",
};

const EYEBROW_TONE_CLASS: Record<NowCompactView["state"], string> = {
  waiting: "text-ink-secondary",
  active: "text-urgent",
  overdue: "text-urgent",
  checkDoneness: "text-ink-secondary",
  complete: "text-ink-secondary",
};

export function NowPanelCompact({
  view,
  slug,
  targetStepKey,
  onOpenStep,
}: NowPanelCompactProps): ReactElement {
  return (
    <section
      aria-label="Now"
      data-now-panel="compact"
      data-state={view.state}
      className="sticky top-[var(--size-topbar-height)] z-30 -mx-4 flex w-[calc(100%+2rem)] flex-col rounded-card border border-border-subtle bg-surface px-4 shadow-now-panel tablet:hidden"
    >
      <div
        className={`flex min-h-0 flex-col ${STATE_VERTICAL_CLASS[view.state]}`}
      >
        <div className="flex items-center justify-between gap-3">
          <p
            className={`type-eyebrow ${EYEBROW_TONE_CLASS[view.state]}`}
          >
            {view.eyebrow}
          </p>
          {view.timer === null ? null : (
            <p className="type-time text-ink">{view.timer}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="type-label-md min-w-0 text-ink">{view.title}</p>
          {view.state === "complete" ? (
            <Link
              href={`/meals/${slug}`}
              className="type-body-sm shrink-0 text-urgent"
            >
              {view.actionLabel}
            </Link>
          ) : (
            <button
              type="button"
              disabled={targetStepKey === null}
              onClick={() => {
                if (targetStepKey !== null) {
                  onOpenStep(targetStepKey);
                }
              }}
              className="type-body-sm shrink-0 cursor-pointer text-urgent disabled:cursor-default"
            >
              {view.actionLabel}
            </button>
          )}
        </div>
        {view.criterion === null ? null : (
          <p className="type-body-sm text-ink-secondary">{view.criterion}</p>
        )}
      </div>
    </section>
  );
}
