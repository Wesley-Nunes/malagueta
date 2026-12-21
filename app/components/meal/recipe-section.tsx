import type { ReactElement } from "react";

import { ImagePlaceholder } from "./image-placeholder";
import { IngredientList } from "./ingredient-list";
import { MeasurementTag } from "./measurement-tag";
import { StepOutline } from "./step-outline";

import { countLabel } from "@/app/lib/count-label";

import type { Recipe } from "@/domain/recipe/schema";

type RecipeSectionProps = {
  recipe: Recipe;
  index: number;
};

export function RecipeSection({
  recipe,
  index,
}: RecipeSectionProps): ReactElement {
  const steps = recipe.components.flatMap((component) => component.steps);
  const titleId = `recipe-${recipe.slug}-title`;

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col gap-4 tablet:flex-row tablet:gap-8 desktop:gap-12"
    >
      <ImagePlaceholder />
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="type-eyebrow text-ink-secondary">{`RECIPE ${index}`}</p>
        <h2
          id={titleId}
          className="type-h2 mt-4 text-ink tablet:mt-3"
        >
          {recipe.name}
        </h2>
        <p className="type-body-md mt-4 max-w-[var(--size-measure)] text-ink-secondary tablet:mt-3 desktop:type-body-lg desktop:mt-3">
          {recipe.description}
        </p>
        <div className="mt-4 flex h-[var(--size-tag-height)] items-center gap-2 tablet:mt-3">
          <p className="type-body-sm whitespace-nowrap text-ink-secondary">
            {`Serves ${recipe.servings} · ${countLabel(
              recipe.components.length,
              "component",
            )} · ${countLabel(steps.length, "step")}`}
          </p>
          <MeasurementTag system={recipe.measurementSystem} />
        </div>
        <div className="mt-4 tablet:mt-3">
          <IngredientList ingredients={recipe.ingredients} />
        </div>
        <div className="mt-4 tablet:mt-3">
          <StepOutline steps={steps} />
        </div>
      </div>
    </article>
  );
}
