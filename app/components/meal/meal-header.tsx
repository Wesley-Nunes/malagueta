import type { ReactElement } from "react";

import { ServeTimeForm } from "./serve-time-form";

import { countLabel } from "@/app/lib/count-label";

import type { Recipe } from "@/domain/recipe/schema";

type MealHeaderProps = {
  recipe: Recipe;
  initialServeTime: string;
};

// 0.1.0 serves the single recipe as the meal.
const RECIPE_COUNT = 1;

export function MealHeader({
  recipe,
  initialServeTime,
}: MealHeaderProps): ReactElement {
  return (
    <header className="flex flex-col gap-2 tablet:flex-row tablet:items-start tablet:gap-8 desktop:gap-12">
      <div className="min-w-0 flex-1">
        <p className="type-eyebrow text-ink-secondary">MEAL</p>
        <h1 className="type-h1 mt-2 text-ink tablet:type-display-sm desktop:type-display-lg">
          {recipe.name}
        </h1>
        <p className="type-body-sm mt-2 text-ink-secondary">
          {`Serves ${recipe.servings} · ${countLabel(RECIPE_COUNT, "recipe")}`}
          <span className="hidden tablet:inline">
            {` · Serve ${initialServeTime}`}
          </span>
        </p>
      </div>
      <ServeTimeForm
        slug={recipe.slug}
        servings={recipe.servings}
        initialServeTime={initialServeTime}
      />
    </header>
  );
}
