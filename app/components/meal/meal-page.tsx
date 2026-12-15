import type { ReactElement } from "react";
import type { Recipe } from "@/domain/recipe/schema";
import { getCachedRecipe } from "@/app/lib/recipe-cache";
import { MealHeader } from "./meal-header";
import { RecipeError } from "./recipe-error";
import { recipeErrorCopy } from "./recipe-error-copy";
import { RecipeSection } from "./recipe-section";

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
