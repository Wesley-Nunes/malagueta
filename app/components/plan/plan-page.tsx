import type { ReactElement } from "react";

import { redirect } from "next/navigation";

import { RecipeError } from "@/app/components/meal/recipe-error";
import { InfeasibleNotice } from "./infeasible-notice";
import { PlanHeader } from "./plan-header";
import { PlanWorkspace } from "./plan-workspace";

import { generatePlan } from "@/domain/plan/generate-plan";
import { RESOURCE_CAPACITY, type Recipe } from "@/domain/recipe/schema";
import { recipeErrorCopy } from "@/app/lib/recipe-error-copy";
import { getCachedRecipe } from "@/app/lib/recipe-cache";
import {
  formatEarliestServeTime,
  serveTimeToDate,
} from "@/app/lib/serve-time";

type PlanPageProps = {
  slug: string;
  serveTime: string;
};

const SECOND_MS = 1_000;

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
      <div className="pb-8 pt-4 tablet:pt-5 desktop:pt-5">
        <p className="type-eyebrow text-ink-secondary">PLAN</p>
        <div className="mt-4">
          <RecipeError title={copy.title} message={copy.message} />
        </div>
      </div>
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
