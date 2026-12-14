import type { Ingredient, MeasurementUnit } from "../../domain/recipe/schema";

export type FormattedIngredient = {
  amount: string;
  name: string;
  optional: boolean;
};

/** Display forms that differ from the schema id, such as `fl-oz` → `fl oz`. */
const UNIT_LABELS: Partial<Record<MeasurementUnit, string>> = {
  "fl-oz": "fl oz",
  cup: "cup",
};

/**
 * Count units carry a real noun and are pluralised. Abbreviations (`g`, `ml`,
 * `tbsp`), `piece` and `to-taste` are not in this map: they never gain an `s`.
 */
const PLURAL_UNITS: Partial<Record<MeasurementUnit, string>> = {
  cup: "cups",
  clove: "cloves",
  slice: "slices",
  sprig: "sprigs",
  bunch: "bunches",
  handful: "handfuls",
  pinch: "pinches",
};

function unitLabel(measurement: MeasurementUnit, quantity: number): string {
  const plural = PLURAL_UNITS[measurement];

  if (plural !== undefined && quantity !== 1) {
    return plural;
  }

  return UNIT_LABELS[measurement] ?? measurement;
}

function formatAmount({ quantity, measurement }: Ingredient): string {
  if (measurement === "to-taste" || quantity === undefined) {
    return "";
  }

  // `piece` is never written; `1` plus the authored name reads as `1 Lemon`.
  if (measurement === "piece") {
    return String(quantity);
  }

  return `${quantity} ${unitLabel(measurement, quantity)}`;
}

/**
 * Formats an ingredient for the fixed 64px amount column. The authored name is
 * returned untouched; the ingredient list appends the optional marker.
 */
export function formatIngredient(ingredient: Ingredient): FormattedIngredient {
  return {
    amount: formatAmount(ingredient),
    name: ingredient.name,
    optional: ingredient.optional,
  };
}
