"use client";

import { use, useState, type ReactElement } from "react";

import { browser } from "react-dom";

import { InfeasibleNotice } from "./infeasible-notice";
import { PlanHeader } from "./plan-header";
import { PlanWorkspace } from "./plan-workspace";

import { buildLocalPlan } from "@/app/lib/local-plan";
import { formatEarliestServeTime } from "@/app/lib/serve-time";

import type { Recipe } from "@/domain/recipe/schema";

type PlanViewProps = {
  recipe: Recipe;
  slug: string;
  serveTime: string;
  stepCount: number;
};

const SECOND_MS = 1_000;

export function PlanView({
  recipe,
  slug,
  serveTime,
  stepCount,
}: PlanViewProps): ReactElement | null {
  // The serve time is a wall-clock time in the cook's time zone; only the
  // browser knows it, so the plan is built here instead of on the server.
  use(browser());

  const [now] = useState(() => new Date());
  const result = buildLocalPlan(recipe, serveTime, now);

  if (result === null) {
    return null;
  }

  if (!result.feasible) {
    const earliestServeTime = formatEarliestServeTime(
      result.earliestServeTime,
    );

    return (
      <div className="pb-8 pt-4 tablet:pt-5 desktop:pt-5">
        <PlanHeader
          recipeName={recipe.name}
          serveTime={serveTime}
          servings={recipe.servings}
          stepCount={stepCount}
          status={null}
        />
        <div className="mt-6 max-w-[480px] tablet:mt-[22px]">
          <InfeasibleNotice
            slug={slug}
            requestedServeTime={serveTime}
            earliestServeTime={earliestServeTime}
          />
        </div>
      </div>
    );
  }

  return (
    <PlanWorkspace
      plan={result.plan}
      initialNowMs={Math.floor(now.getTime() / SECOND_MS) * SECOND_MS}
      recipeName={recipe.name}
      slug={slug}
      serveTime={serveTime}
      servings={recipe.servings}
      stepCount={stepCount}
    />
  );
}
