"use client";

import { useMemo, useSyncExternalStore, type ReactElement } from "react";

import { NowPanelCompact } from "./now-panel-compact";
import { NowPanelFull } from "./now-panel-full";
import { PlanDetails } from "./plan-details";
import { PlanHeader } from "./plan-header";
import { ResetPlanButton } from "./reset-plan-button";
import { StepRow } from "./step-row";
import { TimelineCard } from "./timeline-card";

import type { TimelineBarState } from "@/app/lib/plan-copy";
import { buildPlanExecution, type ActionRowState } from "@/app/lib/plan-execution";
import { formatClockTime } from "@/app/lib/serve-time";

import type { Plan } from "@/domain/plan/generate-plan";

type PlanWorkspaceProps = {
  plan: Plan;
  initialNowMs: number;
  recipeName: string;
  serveTime: string;
  servings: number;
  stepCount: number;
};

const SECOND_MS = 1_000;
const EMPTY_COMPLETED = new Set<string>();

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

export function PlanWorkspace({
  plan,
  initialNowMs,
  recipeName,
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
  const execution = useMemo(
    () => buildPlanExecution(plan, now, EMPTY_COMPLETED),
    [plan, now],
  );
  const barStates = useMemo(() => {
    const states = new Map<string, TimelineBarState>();

    for (const step of execution.steps) {
      for (const action of step.actions) {
        states.set(action.key, barState(action.state));
      }
    }

    return states;
  }, [execution.steps]);

  return (
    <>
      <NowPanelCompact view={execution.compact} />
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
            action={<ResetPlanButton className="w-[120px]" />}
          />
        </div>

        <div className="min-w-0">
          <TimelineCard
            plan={plan}
            now={now}
            barStates={barStates}
            isComplete={execution.statusState === "complete"}
          />
          <p className="type-eyebrow mt-6 text-ink-secondary">STEPS</p>
          <ol className="mt-3 flex flex-col gap-2" aria-label="Plan steps">
            {execution.steps.map((step) => (
              <StepRow key={step.key} step={step} />
            ))}
          </ol>
          <div className="mt-6 tablet:hidden">
            <ResetPlanButton className="w-full" />
          </div>
        </div>

        <div className="hidden self-start tablet:sticky tablet:top-[calc(var(--size-topbar-height)+24px)] tablet:col-start-2 tablet:row-start-2 tablet:block">
          <NowPanelFull view={execution.full} />
          <ResetPlanButton className="mt-4 hidden w-full tablet:inline-flex desktop:hidden" />
          <PlanDetails rows={execution.details} />
        </div>
      </div>
    </>
  );
}
