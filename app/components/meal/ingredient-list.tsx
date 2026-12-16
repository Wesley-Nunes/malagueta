import type { ReactElement } from "react";

import { formatIngredient } from "@/app/lib/ingredients";

import type { Ingredient } from "@/domain/recipe/schema";

type IngredientListProps = {
  ingredients: readonly Ingredient[];
};

export function IngredientList({
  ingredients,
}: IngredientListProps): ReactElement {
  return (
    <ul className="flex flex-col gap-1" aria-label="Ingredients">
      {ingredients.map((ingredient, index) => {
        const formatted = formatIngredient(ingredient);

        return (
          <li
            key={`${formatted.name}-${index}`}
            className="grid grid-cols-[var(--size-numeric-column)_1fr] items-center gap-x-2"
          >
            <span className="type-body-sm text-ink-secondary">
              {formatted.amount}
            </span>
            <span className="type-body-md text-ink">
              {formatted.name}
              {formatted.optional ? (
                <span className="type-body-sm text-ink-secondary">
                  {" "}
                  (optional)
                </span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
