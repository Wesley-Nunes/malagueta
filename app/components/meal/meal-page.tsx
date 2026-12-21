import type { ReactElement } from "react";

import { MealHeader } from "./meal-header";
import { RecipeError } from "./recipe-error";
import { RecipeSection } from "./recipe-section";

import { getCachedRecipe } from "@/app/lib/recipe-cache";
import { recipeErrorCopy } from "@/app/lib/recipe-error-copy";

import type { Recipe } from "@/domain/recipe/schema";

type MealPageProps = {
  params: Promise<{ slug: string }>;
  initialServeTime: string;
};

export async function MealPage({
  params,
  initialServeTime,
}: MealPageProps): Promise<ReactElement> {
  const { slug } = await params;

  let recipe: Recipe;

  try {
    recipe = await getCachedRecipe(slug);
  } catch (error) {
    const copy = recipeErrorCopy(error);

    return (
      <>
        <p className="type-eyebrow text-ink-secondary">MEAL</p>
        <div className="mt-4">
          <RecipeError title={copy.title} message={copy.message} />
        </div>
      </>
    );
  }

  return (
    <>
      <MealHeader recipe={recipe} initialServeTime={initialServeTime} />
      <div className="mt-5 tablet:mt-8">
        <RecipeSection recipe={recipe} index={1} />
      </div>
    </>
  );
}
