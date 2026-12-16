import { describe, expect, it } from "vitest";

import { formatIngredient } from "./ingredients";

describe("formatIngredient", () => {
  it("formats a measured amount with its abbreviation", () => {
    const formatted = formatIngredient({
      name: "Fish steaks",
      quantity: 800,
      measurement: "g",
      optional: false,
    });

    expect(formatted.amount).toBe("800 g");
    expect(formatted.name).toBe("Fish steaks");
    expect(formatted.optional).toBe(false);
  });

  it("pluralises a count unit and keeps its singular form", () => {
    const plural = formatIngredient({
      name: "Garlic, thinly sliced",
      quantity: 2,
      measurement: "clove",
      optional: false,
    });
    const singular = formatIngredient({
      name: "Garlic, thinly sliced",
      quantity: 1,
      measurement: "clove",
      optional: false,
    });

    expect(plural.amount).toBe("2 cloves");
    expect(singular.amount).toBe("1 clove");
  });

  it("formats a decimal cup amount", () => {
    const formatted = formatIngredient({
      name: "Stock",
      quantity: 1.5,
      measurement: "cup",
      optional: false,
    });

    expect(formatted.amount).toBe("1.5 cups");
  });

  it("renders just the number for a piece", () => {
    const formatted = formatIngredient({
      name: "Lemon",
      quantity: 1,
      measurement: "piece",
      optional: false,
    });

    expect(formatted.amount).toBe("1");
  });

  it("renders no amount for a to-taste ingredient", () => {
    const formatted = formatIngredient({
      name: "Lemon pepper",
      measurement: "to-taste",
      optional: false,
    });

    expect(formatted.amount).toBe("");
    expect(formatted.name).toBe("Lemon pepper");
  });

  it("marks an optional ingredient without changing its name", () => {
    const name = "Fresh herbs (oregano, thyme, or rosemary)";
    const formatted = formatIngredient({
      name,
      measurement: "to-taste",
      optional: true,
    });

    expect(formatted.optional).toBe(true);
    expect(formatted.name).toBe(name);
    expect(formatted.amount).toBe("");
  });

  it("keeps a long authored name intact so the list can wrap it", () => {
    const name = "Red or yellow bell pepper, cut into strips";
    const formatted = formatIngredient({
      name,
      quantity: 1,
      measurement: "piece",
      optional: false,
    });

    expect(formatted.name).toBe(name);
    expect(formatted.amount).toBe("1");
  });

  it("keeps imperial abbreviations unchanged", () => {
    const formatted = formatIngredient({
      name: "Olive oil",
      quantity: 30,
      measurement: "fl-oz",
      optional: false,
    });

    expect(formatted.amount).toBe("30 fl oz");
  });
});
