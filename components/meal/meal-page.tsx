import type { ReactElement, ReactNode } from "react";
import type { Recipe } from "@/domain/recipe/schema";
import { Topbar } from "@/components/topbar";
import { countLabel } from "@/lib/count-label";
import {
  getRecipe,
  InvalidRecipeError,
  RecipeNotFoundError,
} from "@/lib/recipes";
import { RecipeError } from "./recipe-error";
import { RecipeSection } from "./recipe-section";

type MealPageProps = {
  params: Promise<{ slug: string }>;
};

const RECIPE_UNAVAILABLE_TITLE = "Recipe unavailable";
const MISSING_RECIPE_MESSAGE =
  "This recipe link is broken or the recipe was removed.";

export async function MealPage({
  params,
}: MealPageProps): Promise<ReactElement> {
  const { slug } = await params;

  let recipe: Recipe;

  try {
    recipe = await getRecipe(slug);
  } catch (error) {
    const copy = recipeErrorCopy(error);

    return (
      <MealPageShell>
        <p className="type-eyebrow text-ink-secondary">MEAL</p>
        <div className="mt-4">
          <RecipeError title={copy.title} message={copy.message} />
        </div>
      </MealPageShell>
    );
  }

  return (
    <MealPageShell context={`Serves ${recipe.servings}`}>
      <MealHeader recipe={recipe} />
      <div className="mt-5 tablet:mt-8">
        <RecipeSection recipe={recipe} index={1} />
      </div>
    </MealPageShell>
  );
}

type MealPageShellProps = {
  context?: string | undefined;
  children?: ReactNode;
};

export function MealPageShell({
  context,
  children,
}: MealPageShellProps): ReactElement {
  return (
    <>
      <Topbar context={context} />
      <main className="page-container pb-16 pt-4 tablet:pt-6 desktop:pt-8">
        {children}
      </main>
    </>
  );
}

function MealHeader({ recipe }: { recipe: Recipe }): ReactElement {
  // 0.1.0 serves the single recipe as the meal.
  const recipeCount = 1;

  return (
    <header>
      <p className="type-eyebrow text-ink-secondary">MEAL</p>
      <h1 className="meal-title mt-2 text-ink">{recipe.name}</h1>
      <p className="type-body-sm mt-2 text-ink-secondary">
        {`Serves ${recipe.servings} · ${countLabel(recipeCount, "recipe")}`}
      </p>
    </header>
  );
}

function recipeErrorCopy(error: unknown): { title: string; message: string } {
  if (error instanceof RecipeNotFoundError) {
    return {
      title: RECIPE_UNAVAILABLE_TITLE,
      message: MISSING_RECIPE_MESSAGE,
    };
  }

  if (error instanceof InvalidRecipeError) {
    return {
      title: RECIPE_UNAVAILABLE_TITLE,
      message: `This recipe is invalid:\n${error.message}`,
    };
  }

  // Never blank the page or surface a 500 for an unexpected loader failure.
  return {
    title: RECIPE_UNAVAILABLE_TITLE,
    message: "This recipe could not be loaded. Try again.",
  };
}
