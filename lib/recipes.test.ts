import { describe, expect, it } from "vitest";
import { getRecipe } from "./recipes";

describe("getRecipe", () => {
  it("loads and validates the 0.1.0 recipe", async () => {
    const recipe = await getRecipe("oven-baked-fish-steaks");

    expect(recipe.name).toBe("Oven-Baked Fish Steaks");
    expect(recipe.servings).toBe(4);
    expect(recipe.components).toHaveLength(1);

    const marinate = recipe.components[0]?.steps
      .find((step) => step.id === "marinate")
      ?.actions.find((action) => action.id === "marinate-fish");

    expect(marinate?.resources).toEqual([
      { resource: "bowl", units: 1 },
    ]);
  });

  it("rejects a slug that escapes the recipes directory", async () => {
    await expect(getRecipe("../package")).rejects.toThrow(
      "Invalid recipe slug",
    );
  });
});
