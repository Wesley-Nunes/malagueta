import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { getRecipe } from "./recipes";
import { InvalidRecipeError, RecipeNotFoundError } from "./recipe-errors";
import { findAction, makeRecipe } from "../../test/fixtures/recipe";

describe("getRecipe", () => {
  it("loads and validates the shipped recipe by slug", async () => {
    const recipe = await getRecipe("oven-baked-fish-steaks-with-vegetables");

    expect(recipe.name).toBe("Oven-Baked Fish Steaks with Vegetables");
    expect(recipe.servings).toBe(4);
    expect(recipe.schemaVersion).toBe(2);
    expect(recipe.measurementSystem).toBe("metric");
    expect(recipe.components).toHaveLength(3);

    expect(recipe.ingredients).toEqual([
      { name: "Fish steaks", quantity: 800, measurement: "g", optional: false },
      { name: "Lemon pepper", measurement: "to-taste", optional: false },
      { name: "Salt", measurement: "to-taste", optional: false },
      { name: "Olive oil", measurement: "to-taste", optional: false },
      {
        name: "Red onion, thinly sliced",
        quantity: 1,
        measurement: "piece",
        optional: false,
      },
      {
        name: "White onion, thinly sliced",
        quantity: 1,
        measurement: "piece",
        optional: false,
      },
      {
        name: "Red or yellow bell pepper, cut into strips",
        quantity: 1,
        measurement: "piece",
        optional: false,
      },
      {
        name: "Sweet pepper, cut into strips",
        quantity: 1,
        measurement: "piece",
        optional: false,
      },
      {
        name: "Garlic, thinly sliced",
        quantity: 2,
        measurement: "clove",
        optional: false,
      },
      {
        name: "Cherry tomatoes, halved",
        quantity: 200,
        measurement: "g",
        optional: false,
      },
      {
        name: "Fresh herbs (oregano, thyme, or rosemary)",
        measurement: "to-taste",
        optional: true,
      },
    ]);

    expect(findAction(recipe, "arrange-vegetables")?.resources).toEqual([
      { resource: "cook", units: 1 },
      { resource: "bowl", units: 1 },
    ]);
  });

  it("rejects a slug that escapes the recipes directory", async () => {
    for (const slug of [
      "../package",
      "../../etc/passwd",
      "a/b",
      "recipes/oven-baked-fish-steaks",
      "..",
      "",
    ]) {
      await expect(getRecipe(slug)).rejects.toThrow(RecipeNotFoundError);
      await expect(getRecipe(slug)).rejects.toThrow("Invalid recipe slug");
    }
  });

  describe("with its own recipes directory", () => {
    let directory: string;

    beforeEach(async () => {
      directory = await mkdtemp(
        path.join(tmpdir(), "malagueta-recipes-"),
      );
    });

    afterEach(async () => {
      await rm(directory, { recursive: true, force: true });
    });

    it("rejects a file whose slug does not match its file name", async () => {
      await writeFile(
        path.join(directory, "wrong.json"),
        JSON.stringify(makeRecipe({ slug: "right" })),
        "utf8",
      );

      await expect(getRecipe("wrong", directory)).rejects.toThrow(
        InvalidRecipeError,
      );
      await expect(getRecipe("wrong", directory)).rejects.toThrow(
        'declares slug "right"',
      );
    });

    it("reports the slug mismatch before other invalid fields", async () => {
      await writeFile(
        path.join(directory, "wrong.json"),
        JSON.stringify({ ...makeRecipe({ slug: "right" }), servings: 0 }),
        "utf8",
      );

      await expect(getRecipe("wrong", directory)).rejects.toThrow(
        InvalidRecipeError,
      );
      await expect(getRecipe("wrong", directory)).rejects.toThrow(
        'declares slug "right"',
      );
    });

    it("reports a missing recipe with the path to check", async () => {
      await expect(getRecipe("missing", directory)).rejects.toThrow(
        RecipeNotFoundError,
      );
      await expect(getRecipe("missing", directory)).rejects.toThrow(
        'Recipe "missing" was not found',
      );
    });

    it("reports malformed JSON", async () => {
      await writeFile(
        path.join(directory, "broken.json"),
        "{ not json",
        "utf8",
      );

      await expect(getRecipe("broken", directory)).rejects.toThrow(
        InvalidRecipeError,
      );
      await expect(getRecipe("broken", directory)).rejects.toThrow(
        'Recipe "broken" is not valid JSON',
      );
    });

    it("reports the offending field of an invalid recipe", async () => {
      await writeFile(
        path.join(directory, "broken.json"),
        JSON.stringify({ ...makeRecipe({ slug: "broken" }), servings: 0 }),
        "utf8",
      );

      await expect(getRecipe("broken", directory)).rejects.toThrow(
        InvalidRecipeError,
      );
      await expect(getRecipe("broken", directory)).rejects.toThrow(
        /Recipe "broken" is invalid[\s\S]*servings/,
      );
    });

    it("rejects a version 1 recipe and names version 2", async () => {
      await writeFile(
        path.join(directory, "old.json"),
        JSON.stringify({
          ...makeRecipe({ slug: "old" }),
          schemaVersion: 1,
        }),
        "utf8",
      );

      await expect(getRecipe("old", directory)).rejects.toThrow(
        InvalidRecipeError,
      );
      await expect(getRecipe("old", directory)).rejects.toThrow(
        /schemaVersion must be 2/,
      );
    });
  });
});
