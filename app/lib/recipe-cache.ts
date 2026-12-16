import { cache } from "react";

import { getRecipe } from "./recipes";

/*
 * Deduplicates the recipe read between the topbar slot and the meal page
 * within one request.
 */
export const getCachedRecipe = cache(getRecipe);
