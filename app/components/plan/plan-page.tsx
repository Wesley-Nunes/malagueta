import { Suspense, type ReactElement } from "react";

import { RecipeError } from "@/app/components/meal/recipe-error";
import { PlanHeader } from "./plan-header";
import { PlanView } from "./plan-view";

import { recipeErrorCopy } from "@/app/lib/recipe-error-copy";
import { getCachedRecipe } from "@/app/lib/recipe-cache";

import type { Recipe } from "@/domain/recipe/schema";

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
      <div className="pb-8 pt-4 tablet:pt-5 desktop:pt-5">
        <p className="type-eyebrow text-ink-secondary">PLAN</p>
        <div className="mt-4">
          <RecipeError title={copy.title} message={copy.message} />
        </div>
      </div>
    );
  }

  const stepCount = recipe.components.reduce(
    (total, component) => total + component.steps.length,
    0,
  );

  return (
    <Suspense
      fallback={
        <div className="pb-8 pt-4 tablet:pt-5 desktop:pt-5">
          <PlanHeader
            recipeName={recipe.name}
            serveTime={serveTime}
            servings={recipe.servings}
            stepCount={stepCount}
            status={null}
          />
        </div>
      }
    >
      <PlanView
        recipe={recipe}
        slug={slug}
        serveTime={serveTime}
        stepCount={stepCount}
      />
    </Suspense>
  );
}
