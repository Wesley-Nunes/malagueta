import { formatDuration } from "./duration";
import { buildTimelineRows, type TimelineStepRow } from "./plan-timeline";
import { formatResources } from "./resource-label";
import { formatClockTime } from "./serve-time";

import type { Plan, PlanEntry } from "@/domain/plan/generate-plan";

export type PlanExecutionStatus =
  | "beforeStart"
  | "inProgress"
  | "behindSchedule"
  | "complete";

export type ActionRowState =
  | "upcoming"
  | "active"
  | "overdue"
  | "checkDoneness"
  | "checked";

export type NowPanelState =
  | "waiting"
  | "active"
  | "overdue"
  | "checkDoneness"
  | "complete";

export type MetaTone = "default" | "urgent";

export type PlanActionView = {
  key: string;
  entry: PlanEntry;
  state: ActionRowState;
  blocked: boolean;
  meta: string;
  criterion: string | null;
};

export type PlanStepView = {
  key: string;
  number: string;
  name: string;
  meta: string;
  metaTone: MetaTone;
  complete: boolean;
  active: boolean;
  running: boolean;
  actions: PlanActionView[];
};

export type UpcomingAction = {
  key: string;
  clockTime: string;
  name: string;
  duration: string;
};

export type NowCompactView = {
  state: NowPanelState;
  eyebrow: string;
  timer: string | null;
  title: string;
  actionLabel: string;
  criterion: string | null;
};

export type NowFullView = {
  state: NowPanelState;
  eyebrow: string;
  timer: string | null;
  title: string;
  meta: string | null;
  instruction: string | null;
  note: string | null;
  upcoming: UpcomingAction[];
};

export type PlanDetailRow = {
  label: string;
  value: string;
};

type IndexedEntry = {
  entry: PlanEntry;
  index: number;
};

export type PlanExecution = {
  statusState: PlanExecutionStatus;
  behindSchedule: boolean;
  promotedKey: string | null;
  compact: NowCompactView;
  full: NowFullView;
  steps: PlanStepView[];
  details: PlanDetailRow[];
};

const MINUTE_MS = 60_000;
const SECOND_MS = 1_000;
const UPCOMING_LIMIT = 3;
const COMPLETE_TITLE = "Meal complete";
const COMPLETE_NOTE =
  "All actions are done. The timeline and steps stay available below.";

function byStartThenEndThenAuthored(
  a: IndexedEntry,
  b: IndexedEntry,
): number {
  return (
    a.entry.start.getTime() - b.entry.start.getTime() ||
    a.entry.end.getTime() - b.entry.end.getTime() ||
    a.index - b.index
  );
}

function approxDuration(entry: PlanEntry): string {
  const duration = formatDuration(entry.durationMin);

  return entry.durationKind === "estimate" ? `About ${duration}` : duration;
}

function upcomingDuration(entry: PlanEntry): string {
  return entry.durationMin === 0 ? "—" : approxDuration(entry);
}

function isCompleted(
  entry: PlanEntry,
  completed: ReadonlySet<string>,
): boolean {
  return completed.has(actionKey(entry));
}

function isBlocked(
  key: string,
  prerequisitesByKey: ReadonlyMap<string, readonly string[]>,
  completed: ReadonlySet<string>,
  cache: Map<string, boolean>,
  visiting: Set<string>,
): boolean {
  const cached = cache.get(key);

  if (cached !== undefined) {
    return cached;
  }

  if (visiting.has(key)) {
    return false;
  }

  visiting.add(key);
  let blocked = false;

  for (const prerequisite of prerequisitesByKey.get(key) ?? []) {
    if (
      !completed.has(prerequisite) ||
      isBlocked(prerequisite, prerequisitesByKey, completed, cache, visiting)
    ) {
      blocked = true;
      break;
    }
  }

  visiting.delete(key);
  cache.set(key, blocked);

  return blocked;
}

/**
 * Prerequisites are the declared dependencies plus every earlier action in
 * the same step row, so actions must be checked in the order the cook sees
 * them. Rows are already ordered by planned start.
 */
function buildPrerequisites(
  rows: readonly TimelineStepRow[],
): Map<string, string[]> {
  const knownKeys = new Set(
    rows.flatMap((row) => row.actions.map(actionKey)),
  );
  const prerequisitesByKey = new Map<string, string[]>();

  for (const row of rows) {
    const earlier: string[] = [];

    for (const entry of row.actions) {
      const key = actionKey(entry);
      const declared = entry.dependsOn
        .map((dependencyId) => `${entry.recipeSlug}:${dependencyId}`)
        .filter((dependencyKey) => knownKeys.has(dependencyKey));

      prerequisitesByKey.set(
        key,
        [...new Set([...declared, ...earlier])],
      );
      earlier.push(key);
    }
  }

  return prerequisitesByKey;
}

function rowState(
  entry: PlanEntry,
  now: Date,
  blocked: boolean,
  completed: ReadonlySet<string>,
): ActionRowState {
  if (isCompleted(entry, completed)) {
    return "checked";
  }

  if (blocked || now.getTime() < entry.start.getTime()) {
    return "upcoming";
  }

  if (now.getTime() < entry.end.getTime()) {
    return "active";
  }

  return entry.durationKind === "estimate" ? "checkDoneness" : "overdue";
}

function remainingWholeMinutes(now: Date, end: Date): number {
  return Math.max(
    1,
    Math.ceil((end.getTime() - now.getTime()) / MINUTE_MS),
  );
}

function overdueWholeMinutes(now: Date, end: Date): number {
  return Math.max(
    1,
    Math.floor((now.getTime() - end.getTime()) / MINUTE_MS),
  );
}

function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(
    0,
    Math.ceil(remainingMs / SECOND_MS),
  );
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function formatOvertime(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / SECOND_MS));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `+${minutes}:${String(seconds).padStart(2, "0")}`;
}

function actionRowMeta(
  entry: PlanEntry,
  state: ActionRowState,
  now: Date,
): string {
  switch (state) {
    case "checked":
      return `Done · ${approxDuration(entry)}`;
    case "upcoming":
      return `${formatResources(entry.resources)} · ${approxDuration(entry)}`;
    case "active": {
      const minutes = remainingWholeMinutes(now, entry.end);
      const remaining =
        entry.durationKind === "estimate"
          ? `About ${minutes} min left`
          : `${minutes} min left`;

      return `Now · ${remaining}`;
    }
    case "overdue":
      return `Overdue · ${overdueWholeMinutes(now, entry.end)} min`;
    case "checkDoneness":
      return "Check doneness";
  }
}

function actionCriterion(
  entry: PlanEntry,
  state: ActionRowState,
): string | null {
  if (state === "checked" || entry.durationKind !== "estimate") {
    return null;
  }

  return entry.doneWhen ?? null;
}

function findPromoted(
  entries: readonly PlanEntry[],
  now: Date,
  completed: ReadonlySet<string>,
  blockedByKey: ReadonlyMap<string, boolean>,
): PlanEntry | null {
  const candidates = entries
    .map((entry, index) => ({ entry, index }))
    .filter(
      ({ entry }) =>
        !isCompleted(entry, completed) &&
        blockedByKey.get(actionKey(entry)) !== true,
    );

  if (candidates.length === 0) {
    return null;
  }

  const started = candidates.filter(
    ({ entry }) => now.getTime() >= entry.start.getTime(),
  );
  const pool = started.length > 0 ? started : candidates;

  if (started.length > 0) {
    pool.sort(
      (a, b) =>
        a.entry.end.getTime() - b.entry.end.getTime() ||
        a.entry.start.getTime() - b.entry.start.getTime() ||
        a.index - b.index,
    );
  } else {
    pool.sort(byStartThenEndThenAuthored);
  }

  return pool[0]?.entry ?? null;
}

function buildUpcoming(
  entries: readonly PlanEntry[],
  viewsByKey: ReadonlyMap<string, PlanActionView>,
  promotedKey: string | null,
): UpcomingAction[] {
  return entries
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) => {
      const key = actionKey(entry);

      return (
        key !== promotedKey &&
        viewsByKey.get(key)?.state === "upcoming"
      );
    })
    .sort(byStartThenEndThenAuthored)
    .slice(0, UPCOMING_LIMIT)
    .map(({ entry }) => ({
      key: actionKey(entry),
      clockTime: formatClockTime(entry.start),
      name: entry.actionName,
      duration: upcomingDuration(entry),
    }));
}

function completeMeta(
  plan: Plan,
  entries: readonly PlanEntry[],
): string {
  const components = new Set(
    entries.map((entry) => `${entry.recipeSlug}:${entry.componentId}`),
  );
  const steps = new Set(
    entries.map((entry) => `${entry.recipeSlug}:${entry.stepId}`),
  );

  return `Served at ${formatClockTime(
    plan.serveTime,
  )} · ${components.size} components · ${steps.size} steps`;
}

function buildCompletePanel(
  plan: Plan,
  entries: readonly PlanEntry[],
): { compact: NowCompactView; full: NowFullView } {
  const serveTime = formatClockTime(plan.serveTime);

  return {
    compact: {
      state: "complete",
      eyebrow: "COMPLETE",
      timer: serveTime,
      title: COMPLETE_TITLE,
      actionLabel: "View meal",
      criterion: null,
    },
    full: {
      state: "complete",
      eyebrow: "SUMMARY",
      timer: null,
      title: COMPLETE_TITLE,
      meta: completeMeta(plan, entries),
      instruction: null,
      note: COMPLETE_NOTE,
      upcoming: [],
    },
  };
}

function buildPromotedPanel(
  promoted: PlanEntry,
  promotedState: Exclude<ActionRowState, "checked">,
  now: Date,
  upcoming: UpcomingAction[],
): { compact: NowCompactView; full: NowFullView } {
  const resource = formatResources(promoted.resources);
  const criterion =
    promoted.durationKind === "estimate"
      ? (promoted.doneWhen ?? null)
      : null;

  switch (promotedState) {
    case "upcoming": {
      const waitMinutes = Math.max(
        0,
        Math.floor(
          (promoted.start.getTime() - now.getTime()) / MINUTE_MS,
        ),
      );

      return {
        compact: {
          state: "waiting",
          eyebrow: `NEXT AT ${formatClockTime(promoted.start)}`,
          timer: `in ${waitMinutes} min`,
          title: promoted.actionName,
          actionLabel: "Open",
          criterion: null,
        },
        full: {
          state: "waiting",
          eyebrow: "NEXT",
          timer: null,
          title: promoted.actionName,
          meta: `${resource} · ${approxDuration(promoted)}`,
          instruction: null,
          note: null,
          upcoming,
        },
      };
    }
    case "active": {
      const remainingMs = Math.max(
        0,
        promoted.end.getTime() - now.getTime(),
      );
      const remainingMinutes = remainingWholeMinutes(now, promoted.end);
      const remaining =
        promoted.durationKind === "estimate"
          ? `About ${remainingMinutes} min left`
          : `${remainingMinutes} min left`;

      return {
        compact: {
          state: "active",
          eyebrow: "NOW",
          timer: formatCountdown(remainingMs),
          title: promoted.actionName,
          actionLabel: "Open",
          criterion,
        },
        full: {
          state: "active",
          eyebrow: "NOW",
          timer: formatCountdown(remainingMs),
          title: promoted.actionName,
          meta: `${remaining} · ${resource}`,
          instruction: criterion ?? promoted.instruction,
          note: null,
          upcoming,
        },
      };
    }
    case "overdue": {
      const overdueMinutes = overdueWholeMinutes(now, promoted.end);
      const elapsedMs = Math.max(
        0,
        now.getTime() - promoted.end.getTime(),
      );
      const timer = formatOvertime(elapsedMs);

      return {
        compact: {
          state: "overdue",
          eyebrow: `OVERDUE BY ${overdueMinutes} MIN`,
          timer,
          title: promoted.actionName,
          actionLabel: "Open",
          criterion: null,
        },
        full: {
          state: "overdue",
          eyebrow: "OVERDUE",
          timer,
          title: promoted.actionName,
          meta: `Overdue by ${overdueMinutes} min · ${resource}`,
          instruction: promoted.instruction,
          note: null,
          upcoming,
        },
      };
    }
    case "checkDoneness":
      return {
        compact: {
          state: "checkDoneness",
          eyebrow: "CHECK DONENESS",
          timer: null,
          title: promoted.actionName,
          actionLabel: "Open",
          criterion,
        },
        full: {
          state: "checkDoneness",
          eyebrow: "CHECK DONENESS",
          timer: null,
          title: promoted.actionName,
          meta: `Check doneness · ${resource}`,
          instruction: criterion,
          note: null,
          upcoming,
        },
      };
  }
}

function stepMeta(
  actions: readonly PlanActionView[],
  rowEnd: Date,
  now: Date,
  holdsPromoted: boolean,
  promotedState: ActionRowState | null,
  complete: boolean,
  totalMinutes: number,
): { meta: string; metaTone: MetaTone } {
  if (complete) {
    return {
      meta: `Done · ${formatDuration(totalMinutes)}`,
      metaTone: "default",
    };
  }

  const total = actions.length;
  const done = actions.filter((action) => action.state === "checked").length;
  const running = actions.some(
    (action) =>
      action.state === "active" ||
      action.state === "overdue" ||
      action.state === "checkDoneness",
  );

  if (!running) {
    if (done > 0) {
      return {
        meta: `${done} of ${total} done`,
        metaTone: "default",
      };
    }

    return {
      meta: `${total} ${total === 1 ? "action" : "actions"} · ${formatDuration(
        totalMinutes,
      )}`,
      metaTone: "default",
    };
  }

  const overdue = actions
    .filter((action) => action.state === "overdue")
    .map((action) => overdueWholeMinutes(now, action.entry.end));

  if (overdue.length > 0) {
    const minutes = Math.max(...overdue);

    return {
      meta: `${done} of ${total} done · ${minutes} min overdue`,
      metaTone: "urgent",
    };
  }

  if (holdsPromoted && promotedState === "checkDoneness") {
    return {
      meta: `${done} of ${total} done · Check doneness`,
      metaTone: "default",
    };
  }

  const hasActive = actions.some((action) => action.state === "active");

  if (!hasActive) {
    return {
      meta: `${done} of ${total} done · Check doneness`,
      metaTone: "default",
    };
  }

  const remaining = remainingWholeMinutes(now, rowEnd);
  const estimated = actions.some(
    (action) =>
      action.state !== "checked" &&
      action.entry.durationKind === "estimate",
  );
  const left = estimated
    ? `About ${remaining} min left`
    : `${remaining} min left`;

  return {
    meta: `${done} of ${total} done · ${left}`,
    metaTone: "default",
  };
}

export function actionKey(entry: PlanEntry): string {
  return `${entry.recipeSlug}:${entry.actionId}`;
}

export function buildPlanExecution(
  plan: Plan,
  now: Date,
  completed: ReadonlySet<string>,
): PlanExecution {
  const entries = plan.entries;
  const rows = buildTimelineRows(entries);
  const prerequisitesByKey = buildPrerequisites(rows);
  const blockedCache = new Map<string, boolean>();
  const blockedByKey = new Map<string, boolean>();

  for (const entry of entries) {
    const key = actionKey(entry);

    blockedByKey.set(
      key,
      !isCompleted(entry, completed) &&
        isBlocked(
          key,
          prerequisitesByKey,
          completed,
          blockedCache,
          new Set(),
        ),
    );
  }

  const statesByKey = new Map<string, ActionRowState>();

  for (const entry of entries) {
    const key = actionKey(entry);

    statesByKey.set(
      key,
      rowState(
        entry,
        now,
        blockedByKey.get(key) === true,
        completed,
      ),
    );
  }

  const viewsByKey = new Map<string, PlanActionView>();

  for (const entry of entries) {
    const key = actionKey(entry);
    const state = statesByKey.get(key) ?? "upcoming";

    viewsByKey.set(key, {
      key,
      entry,
      state,
      blocked: blockedByKey.get(key) === true,
      meta: actionRowMeta(entry, state, now),
      criterion: actionCriterion(entry, state),
    });
  }

  const allDone = entries.every((entry) =>
    isCompleted(entry, completed),
  );
  const behindSchedule = entries.some((entry) => {
    const key = actionKey(entry);

    return (
      !isCompleted(entry, completed) &&
      blockedByKey.get(key) !== true &&
      now.getTime() >= entry.start.getTime() &&
      now.getTime() >= entry.end.getTime() &&
      entry.durationKind === "fixed"
    );
  });
  const promoted = allDone
    ? null
    : findPromoted(entries, now, completed, blockedByKey);
  const promotedKey = promoted === null ? null : actionKey(promoted);
  const promotedState =
    promotedKey === null
      ? null
      : (statesByKey.get(promotedKey) ?? null);

  const steps = rows.map((row, index): PlanStepView => {
    const actionViews = row.actions.map(
      (entry) =>
        viewsByKey.get(actionKey(entry)) ?? {
          key: actionKey(entry),
          entry,
          state: "upcoming" as const,
          blocked: false,
          meta: actionRowMeta(entry, "upcoming", now),
          criterion: actionCriterion(entry, "upcoming"),
        },
    );
    const totalMinutes = row.actions.reduce(
      (total, entry) => total + entry.durationMin,
      0,
    );
    const complete =
      actionViews.length > 0 &&
      actionViews.every((action) => action.state === "checked");
    const holdsPromoted =
      promotedKey !== null &&
      actionViews.some((action) => action.key === promotedKey);
    const active =
      holdsPromoted &&
      (promotedState === "active" ||
        promotedState === "overdue" ||
        promotedState === "checkDoneness");
    const running = actionViews.some(
      (action) =>
        action.state === "active" ||
        action.state === "overdue" ||
        action.state === "checkDoneness",
    );
    const meta = stepMeta(
      actionViews,
      row.end,
      now,
      holdsPromoted,
      promotedState,
      complete,
      totalMinutes,
    );

    return {
      key: row.key,
      number: String(index + 1).padStart(2, "0"),
      name: row.stepName,
      meta: meta.meta,
      metaTone: meta.metaTone,
      complete,
      active,
      running,
      actions: actionViews,
    };
  });

  const details: PlanDetailRow[] = [
    { label: "Starts", value: formatClockTime(plan.start) },
    { label: "Serve", value: formatClockTime(plan.serveTime) },
    {
      label: "Duration",
      value: formatDuration(
        Math.max(
          0,
          Math.round(
            (plan.serveTime.getTime() - plan.start.getTime()) /
              MINUTE_MS,
          ),
        ),
      ),
    },
    {
      label: "Resources",
      value: String(
        new Set(
          entries.flatMap((entry) =>
            entry.resources.map((demand) => demand.resource),
          ),
        ).size,
      ),
    },
  ];

  const upcoming = buildUpcoming(entries, viewsByKey, promotedKey);
  let panel: { compact: NowCompactView; full: NowFullView };

  if (
    !allDone &&
    promoted !== null &&
    promotedState !== null &&
    promotedState !== "checked"
  ) {
    panel = buildPromotedPanel(promoted, promotedState, now, upcoming);
  } else {
    panel = buildCompletePanel(plan, entries);
  }

  let status: PlanExecutionStatus = "inProgress";

  if (allDone) {
    status = "complete";
  } else if (now.getTime() < plan.start.getTime()) {
    status = "beforeStart";
  } else if (behindSchedule) {
    status = "behindSchedule";
  }

  return {
    statusState: status,
    behindSchedule,
    promotedKey,
    compact: panel.compact,
    full: panel.full,
    steps,
    details,
  };
}
