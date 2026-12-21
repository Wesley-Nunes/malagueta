import type { ReactElement } from "react";

import type { PlanActionView } from "@/app/lib/plan-execution";

import styles from "./action-row.module.css";

type ActionRowProps = {
  action: PlanActionView;
  disabled: boolean;
  onToggleAction: (key: string, checked: boolean) => void;
};

const NAME_TONE_CLASS = {
  upcoming: "text-ink",
  active: "text-urgent",
  overdue: "text-urgent",
  checkDoneness: "text-ink",
  checked: "text-ink-secondary",
} as const;

function checkboxClass(
  checked: boolean,
  disabled: boolean,
  pulse: boolean,
): string {
  const base =
    "col-start-1 row-start-1 m-0 h-6 w-6 shrink-0 appearance-none rounded-control border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

  if (disabled) {
    return `${base} border-border-subtle bg-disabled-bg`;
  }

  if (checked) {
    return `${base} border-primary bg-primary group-hover:border-primary-hover group-hover:bg-primary-hover`;
  }

  return `${base} border-border-strong bg-surface group-hover:bg-hover ${
    pulse ? styles.pulse : ""
  }`;
}

export function ActionRow({
  action,
  disabled,
  onToggleAction,
}: ActionRowProps): ReactElement {
  const checked = action.state === "checked";
  const locked = disabled || action.blocked;
  const ready =
    action.state === "overdue" || action.state === "checkDoneness";

  return (
    <li
      data-action-row
      data-state={action.state}
      data-blocked={action.blocked ? "true" : "false"}
      data-ready={ready ? "true" : "false"}
      className="px-2 py-2"
    >
      <label
        className={`flex min-h-11 -my-2.5 items-center gap-2 ${
          locked ? "cursor-default" : "group cursor-pointer"
        }`}
      >
        <span className="grid h-6 w-6 shrink-0 place-items-center">
          <input
            type="checkbox"
            checked={checked}
            disabled={locked}
            data-ready-pulse={ready ? "true" : undefined}
            aria-label={action.entry.actionName}
            onChange={(event) =>
              onToggleAction(action.key, event.target.checked)
            }
            className={checkboxClass(checked, disabled, ready)}
          />
          {checked ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className={`pointer-events-none col-start-1 row-start-1 h-4 w-4 ${
                disabled ? "text-disabled-text" : "text-on-primary"
              }`}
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
        <span
          className={`type-label-sm min-w-0 flex-1 ${NAME_TONE_CLASS[action.state]}`}
        >
          {action.entry.actionName}
        </span>
        <span className="type-body-sm shrink-0 whitespace-nowrap text-right text-ink-secondary">
          {action.meta}
        </span>
      </label>
      {action.criterion === null ? null : (
        <p className="type-body-sm mt-1 pl-8 text-ink-secondary">
          {action.criterion}
        </p>
      )}
    </li>
  );
}
