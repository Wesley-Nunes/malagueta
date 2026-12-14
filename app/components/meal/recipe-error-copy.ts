import {
  InvalidRecipeError,
  RecipeNotFoundError,
} from "@/app/lib/recipe-errors";

type RecipeErrorCopy = {
  title: string;
  message: string;
};

const RECIPE_UNAVAILABLE_TITLE = "Recipe unavailable";
const MISSING_RECIPE_MESSAGE =
  "This recipe link is broken or the recipe was removed.";
const UNKNOWN_RECIPE_MESSAGE =
  "This recipe could not be loaded. Try again.";

export function recipeErrorCopy(error: unknown): RecipeErrorCopy {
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

  return {
    title: RECIPE_UNAVAILABLE_TITLE,
    message: UNKNOWN_RECIPE_MESSAGE,
  };
}
