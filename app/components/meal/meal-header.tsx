import type { ReactElement } from "react";
import type { Recipe } from "@/domain/recipe/schema";
import { countLabel } from "@/app/lib/count-label";

type MealHeaderProps = {
  recipe: Recipe;
};

// 0.1.0 serves the single recipe as the meal.
const RECIPE_COUNT = 1;

export function MealHeader({ recipe }: MealHeaderProps): ReactElement {
  return (
    <header>
      <p className="type-eyebrow text-ink-secondary">MEAL</p>
      <h1 className="type-h1 mt-2 text-ink tablet:type-display-sm desktop:type-display-lg">
        {recipe.name}
      </h1>
      <p className="type-body-sm mt-2 text-ink-secondary">
        {`Serves ${recipe.servings} · ${countLabel(RECIPE_COUNT, "recipe")}`}
      </p>
    </header>
  );
}
