import { cache } from "react";

import { getRecipe } from "./recipes";

/*
 * Deduplicates the recipe read between the meal layout (topbar context) and
 * the meal page within one request.
 */
export const getCachedRecipe = cache(getRecipe);
