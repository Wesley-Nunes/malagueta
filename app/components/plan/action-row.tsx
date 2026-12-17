import type { ReactElement } from "react";

import type { PlanActionView } from "@/app/lib/plan-execution";

type ActionRowProps = {
  action: PlanActionView;
};

const NAME_TONE_CLASS = {
  upcoming: "text-ink",
  active: "text-urgent",
  overdue: "text-urgent",
  checkDoneness: "text-ink",
  checked: "text-ink-secondary",
} as const;

export function ActionRow({ action }: ActionRowProps): ReactElement {
  const checked = action.state === "checked";

  return (
    <li
      data-action-row
      data-state={action.state}
      className="px-2 py-2"
    >
      <div className="grid grid-cols-[24px_minmax(0,1fr)] gap-x-2">
        <span
          aria-hidden="true"
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-control border ${
            checked
              ? "border-primary bg-primary text-on-primary"
              : "border-border-strong bg-transparent"
          }`}
        >
          {checked ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                d="M6 12.5 10 16.5 18 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : null}
        </span>
        <div className="flex min-w-0 items-center justify-between gap-2">
          <span
            className={`type-label-sm min-w-0 ${NAME_TONE_CLASS[action.state]}`}
          >
            {action.entry.actionName}
          </span>
          <span className="type-body-sm shrink-0 whitespace-nowrap text-right text-ink-secondary">
            {action.meta}
          </span>
        </div>
      </div>
      {action.criterion === null ? null : (
        <p className="type-body-sm mt-1 pl-8 text-ink-secondary">
          {action.criterion}
        </p>
      )}
    </li>
  );
}
