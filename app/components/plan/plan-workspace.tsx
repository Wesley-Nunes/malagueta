"use client";

import {
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactElement,
} from "react";

import { NowPanelCompact } from "./now-panel-compact";
import { NowPanelFull } from "./now-panel-full";
import { PlanDetails } from "./plan-details";
import { PlanHeader } from "./plan-header";
import { ResetPlanButton } from "./reset-plan-button";
import { StepRow } from "./step-row";
import { TimelineCard } from "./timeline-card";

import { usePlanProgress } from "@/app/hooks/use-plan-progress";
import type { TimelineBarState } from "@/app/lib/plan-copy";
import {
  actionKey,
  buildPlanExecution,
  type ActionRowState,
} from "@/app/lib/plan-execution";
import {
  PLAN_RESET_CONFIRM,
  planProgressStorageKey,
} from "@/app/lib/plan-progress";
import { formatClockTime } from "@/app/lib/serve-time";

import type { Plan } from "@/domain/plan/generate-plan";

type PlanWorkspaceProps = {
  plan: Plan;
  initialNowMs: number;
  recipeName: string;
  slug: string;
  serveTime: string;
  servings: number;
  stepCount: number;
};

type ExpansionState = {
  activeKey: string | null;
  completed: ReadonlySet<string>;
  complete: boolean;
  keys: ReadonlySet<string>;
};

const SECOND_MS = 1_000;
const TABLET_MEDIA_QUERY = "(min-width: 768px)";

let clockSnapshot = 0;

function getClockSnapshot(): number {
  const second = Math.floor(Date.now() / SECOND_MS) * SECOND_MS;

  if (second !== clockSnapshot) {
    clockSnapshot = second;
  }

  return clockSnapshot;
}

function subscribeClock(onStoreChange: () => void): () => void {
  const intervalId = window.setInterval(onStoreChange, SECOND_MS);

  return () => window.clearInterval(intervalId);
}

function barState(state: ActionRowState): TimelineBarState {
  switch (state) {
    case "checked":
      return "complete";
    case "checkDoneness":
      return "active";
    default:
      return state;
  }
}

function isMobileViewport(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return !window.matchMedia(TABLET_MEDIA_QUERY).matches;
}

function autoExpandedKeys(
  activeStepKey: string | null,
  complete: boolean,
): ReadonlySet<string> {
  if (complete || activeStepKey === null) {
    return new Set();
  }

  return new Set([activeStepKey]);
}

function nextExpandedKeys(
  previous: ReadonlySet<string>,
  activeStepKey: string | null,
  previousActiveKey: string | null,
  completedChanged: boolean,
  complete: boolean,
  incompleteStepKeys: ReadonlySet<string>,
): ReadonlySet<string> {
  if (complete) {
    return new Set();
  }

  const activeChanged = activeStepKey !== previousActiveKey;

  if (
    activeStepKey === null ||
    (!activeChanged && !completedChanged)
  ) {
    return previous;
  }

  if (isMobileViewport()) {
    const keepsFocusedStep = [...previous].some((key) =>
      incompleteStepKeys.has(key),
    );

    if (keepsFocusedStep) {
      return previous;
    }

    return new Set([activeStepKey]);
  }

  const next = new Set(previous);

  if (completedChanged) {
    for (const key of [...next]) {
      if (!incompleteStepKeys.has(key)) {
        next.delete(key);
      }
    }
  }

  if (activeChanged && previousActiveKey !== null) {
    const keepPrevious =
      completedChanged && incompleteStepKeys.has(previousActiveKey);

    if (!keepPrevious) {
      next.delete(previousActiveKey);
    }
  }

  next.add(activeStepKey);

  return next;
}

function scrollToStep(stepKey: string): void {
  const rows = document.querySelectorAll<HTMLElement>("[data-step-row]");
  const target = Array.from(rows).find(
    (row) => row.dataset.stepKey === stepKey,
  );

  if (target === undefined) {
    return;
  }

  const topbarHeight =
    document.querySelector("header")?.getBoundingClientRect().height ?? 0;
  const compactPanelHeight =
    document
      .querySelector<HTMLElement>("[data-now-panel='compact']")
      ?.getBoundingClientRect().height ?? 0;
  const top =
    target.getBoundingClientRect().top +
    window.scrollY -
    topbarHeight -
    compactPanelHeight -
    16;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  window.scrollTo({
    top: Math.max(0, top),
    behavior: reducedMotion ? "auto" : "smooth",
  });
}

export function PlanWorkspace({
  plan,
  initialNowMs,
  recipeName,
  slug,
  serveTime,
  servings,
  stepCount,
}: PlanWorkspaceProps): ReactElement {
  const nowMs = useSyncExternalStore(
    subscribeClock,
    getClockSnapshot,
    () => initialNowMs,
  );
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const knownKeys = useMemo(
    () => new Set(plan.entries.map((entry) => actionKey(entry))),
    [plan.entries],
  );
  const storageKey = useMemo(
    () => planProgressStorageKey(slug, plan),
    [plan, slug],
  );
  const { completed, completedAt, setActionCompleted, resetProgress } =
    usePlanProgress(storageKey, knownKeys);
  const execution = useMemo(
    () => buildPlanExecution(plan, now, completed),
    [completed, now, plan],
  );
  const activeStepKey =
    execution.steps.find((step) => step.active)?.key ?? null;
  const isComplete = execution.statusState === "complete";
  const barStates = useMemo(() => {
    const states = new Map<string, TimelineBarState>();

    for (const step of execution.steps) {
      for (const action of step.actions) {
        states.set(action.key, barState(action.state));
      }
    }

    return states;
  }, [execution.steps]);
  const promotedStepKey = useMemo(() => {
    if (execution.promotedKey === null) {
      return null;
    }

    return (
      execution.steps.find((step) =>
        step.actions.some((action) => action.key === execution.promotedKey),
      )?.key ?? null
    );
  }, [execution.promotedKey, execution.steps]);
  const incompleteStepKeys = useMemo(
    () =>
      new Set(
        execution.steps
          .filter((step) => !step.complete)
          .map((step) => step.key),
      ),
    [execution.steps],
  );
  const [expansion, setExpansion] = useState<ExpansionState>(() => ({
    activeKey: activeStepKey,
    completed,
    complete: isComplete,
    keys: autoExpandedKeys(activeStepKey, isComplete),
  }));

  if (
    expansion.activeKey !== activeStepKey ||
    expansion.completed !== completed ||
    expansion.complete !== isComplete
  ) {
    setExpansion({
      activeKey: activeStepKey,
      completed,
      complete: isComplete,
      keys: nextExpandedKeys(
        expansion.keys,
        activeStepKey,
        expansion.activeKey,
        expansion.completed !== completed,
        isComplete,
        incompleteStepKeys,
      ),
    });
  }

  function handleToggleStep(stepKey: string): void {
    setExpansion((previous) => {
      const keys = new Set(previous.keys);

      if (keys.has(stepKey)) {
        keys.delete(stepKey);
      } else if (isMobileViewport()) {
        keys.clear();
        keys.add(stepKey);
      } else {
        keys.add(stepKey);
      }

      return { ...previous, keys };
    });
  }

  function handleOpenStep(stepKey: string): void {
    setExpansion((previous) => {
      const keys = new Set(previous.keys);

      if (isMobileViewport()) {
        keys.clear();
      }

      keys.add(stepKey);

      return { ...previous, keys };
    });
    window.requestAnimationFrame(() => scrollToStep(stepKey));
  }

  function handleToggleAction(key: string, checked: boolean): void {
    if (isComplete) {
      return;
    }

    setActionCompleted(key, checked, new Date());
  }

  function handleReset(): void {
    if (!window.confirm(PLAN_RESET_CONFIRM)) {
      return;
    }

    resetProgress();
    setExpansion((previous) => ({
      ...previous,
      keys: new Set(),
    }));
  }

  return (
    <>
      <NowPanelCompact
        view={execution.compact}
        slug={slug}
        targetStepKey={promotedStepKey}
        onOpenStep={handleOpenStep}
      />
      <div className="grid grid-cols-1 gap-y-7 pb-8 pt-[6px] tablet:grid-cols-[416px_280px] tablet:gap-x-6 tablet:gap-y-[22px] tablet:pt-5 desktop:grid-cols-[872px_360px] desktop:gap-x-12">
        <div className="tablet:col-span-2">
          <PlanHeader
            recipeName={recipeName}
            serveTime={serveTime}
            servings={servings}
            stepCount={stepCount}
            status={{
              state: execution.statusState,
              startTime: formatClockTime(plan.start),
            }}
            action={
              <ResetPlanButton
                className="w-[120px]"
                onClick={handleReset}
              />
            }
          />
        </div>

        <div className="min-w-0">
          <TimelineCard
            plan={plan}
            now={now}
            barStates={barStates}
            isComplete={isComplete}
            completedAt={completedAt}
          />
          <p className="type-eyebrow mt-6 text-ink-secondary">STEPS</p>
          <ol className="mt-3 flex flex-col gap-2" aria-label="Plan steps">
            {execution.steps.map((step) => (
              <StepRow
                key={step.key}
                step={step}
                expanded={expansion.keys.has(step.key)}
                disabled={isComplete}
                onToggle={handleToggleStep}
                onToggleAction={handleToggleAction}
              />
            ))}
          </ol>
          <div className="mt-6 tablet:hidden">
            <ResetPlanButton className="w-full" onClick={handleReset} />
          </div>
        </div>

        <div className="hidden self-start tablet:sticky tablet:top-[calc(var(--size-topbar-height)+24px)] tablet:col-start-2 tablet:row-start-2 tablet:block">
          <NowPanelFull view={execution.full} />
          <ResetPlanButton
            className="mt-4 hidden w-full tablet:inline-flex desktop:hidden"
            onClick={handleReset}
          />
          <PlanDetails rows={execution.details} />
        </div>
      </div>
    </>
  );
}
