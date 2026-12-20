import {
  generatePlan,
  type PlanResult,
} from "../../domain/plan/generate-plan";
import { RESOURCE_CAPACITY, type Recipe } from "../../domain/recipe/schema";

import { serveTimeToDate } from "./serve-time";

/**
 * Builds the plan against the runtime's local clock. Running this in the
 * browser uses the cook's time zone, so the serve time means that wall-clock
 * time wherever the user is, independent of the server's time zone.
 */
export function buildLocalPlan(
  recipe: Recipe,
  serveTime: string,
  now: Date,
): PlanResult | null {
  const serveDate = serveTimeToDate(serveTime, now);

  if (serveDate === null) {
    return null;
  }

  return generatePlan({
    recipes: [recipe],
    serveTime: serveDate,
    now,
    capacities: RESOURCE_CAPACITY,
  });
}
