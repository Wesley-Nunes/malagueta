import type { ReactElement } from "react";

import { getCachedRecipe } from "@/app/lib/recipe-cache";

import type { Recipe } from "@/domain/recipe/schema";

type MealTopbarPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function MealTopbarPage({
  params,
}: MealTopbarPageProps): Promise<ReactElement | null> {
  const { slug } = await params;
  let recipe: Recipe;

  try {
    recipe = await getCachedRecipe(slug);
  } catch {
    return null;
  }

  return <>{`Serves ${recipe.servings}`}</>;
}
