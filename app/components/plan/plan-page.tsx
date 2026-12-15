import type { ReactElement } from "react";
import { redirect } from "next/navigation";
import { generatePlan } from "@/domain/plan/generate-plan";
import { RESOURCE_CAPACITY, type Recipe } from "@/domain/recipe/schema";
import { RecipeError } from "@/app/components/meal/recipe-error";
import { recipeErrorCopy } from "@/app/components/meal/recipe-error-copy";
import { getCachedRecipe } from "@/app/lib/recipe-cache";
import {
  formatClockTime,
  formatEarliestServeTime,
  serveTimeToDate,
} from "@/app/lib/serve-time";
import { InfeasibleNotice } from "./infeasible-notice";
import { PlanHeader } from "./plan-header";
import { TimelineCard } from "./timeline-card";

type PlanPageProps = {
  slug: string;
  serveTime: string;
};

export async function PlanPage({
  slug,
  serveTime,
}: PlanPageProps): Promise<ReactElement> {
  let recipe: Recipe;

  try {
    recipe = await getCachedRecipe(slug);
  } catch (error) {
    const copy = recipeErrorCopy(error);

    return (
      <>
        <p className="type-eyebrow text-ink-secondary">PLAN</p>
        <div className="mt-4">
          <RecipeError title={copy.title} message={copy.message} />
        </div>
      </>
    );
  }

  const now = new Date();
  const serveDate = serveTimeToDate(serveTime, now);

  if (serveDate === null) {
    redirect(`/meals/${slug}`);
  }

  const result = generatePlan({
    recipes: [recipe],
    serveTime: serveDate,
    now,
    capacities: RESOURCE_CAPACITY,
  });
  const stepCount = recipe.components.reduce(
    (total, component) => total + component.steps.length,
    0,
  );

  if (!result.feasible) {
    const earliestServeTime = formatEarliestServeTime(
      result.earliestServeTime,
    );

    return (
      <>
        <PlanHeader
          recipeName={recipe.name}
          serveTime={serveTime}
          servings={recipe.servings}
          stepCount={stepCount}
          status={null}
        />
        <div className="mt-6">
          <InfeasibleNotice
            slug={slug}
            requestedServeTime={serveTime}
            earliestServeTime={earliestServeTime}
          />
        </div>
      </>
    );
  }

  const status = {
    state:
      now.getTime() < result.plan.start.getTime()
        ? ("beforeStart" as const)
        : ("inProgress" as const),
    startTime: formatClockTime(result.plan.start),
  };

  return (
    <>
      <PlanHeader
        recipeName={recipe.name}
        serveTime={serveTime}
        servings={recipe.servings}
        stepCount={stepCount}
        status={status}
      />
      <div className="mt-6 max-w-[358px] tablet:max-w-[416px] desktop:max-w-[872px]">
        <TimelineCard plan={result.plan} now={now} />
      </div>
    </>
  );
}
