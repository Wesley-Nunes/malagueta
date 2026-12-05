import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { getRecipe } from "./recipes";

function validRecipe(slug: string) {
  return {
    schemaVersion: 1,
    slug,
    name: "Test recipe",
    description: "A recipe used by the loader tests.",
    servings: 2,
    ingredients: [{ name: "Ingredient", quantity: "1" }],
    components: [
      {
        id: "component",
        name: "Component",
        steps: [
          {
            id: "step",
            name: "Step",
            actions: [
              {
                id: "action",
                name: "Action",
                instruction: "Do the action.",
                durationMin: 5,
                dependsOn: [],
                resources: [{ resource: "bowl", units: 1 }],
              },
            ],
          },
        ],
      },
    ],
  };
}

describe("getRecipe", () => {
  it("loads and validates the demo recipe skeleton by slug", async () => {
    const recipe = await getRecipe("oven-baked-fish-steaks");

    expect(recipe.name).toBe("Oven-Baked Fish Steaks");
    expect(recipe.servings).toBe(4);
    expect(recipe.components).toHaveLength(1);

    const marinate = recipe.components[0]?.steps
      .find((step) => step.id === "marinate")
      ?.actions.find((action) => action.id === "marinate-fish");

    expect(marinate?.resources).toEqual([{ resource: "bowl", units: 1 }]);
  });

  it("rejects a slug that escapes the recipes directory", async () => {
    for (const slug of [
      "../package",
      "../../etc/passwd",
      "recipes/oven-baked-fish-steaks",
      "..",
      "",
    ]) {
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
        JSON.stringify(validRecipe("right")),
        "utf8",
      );

      await expect(getRecipe("wrong", directory)).rejects.toThrow(
        'declares slug "right"',
      );
    });

    it("reports a missing recipe with the path to check", async () => {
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
        'Recipe "broken" is not valid JSON',
      );
    });

    it("reports the offending field of an invalid recipe", async () => {
      await writeFile(
        path.join(directory, "broken.json"),
        JSON.stringify({ ...validRecipe("broken"), servings: 0 }),
        "utf8",
      );

      await expect(getRecipe("broken", directory)).rejects.toThrow(
        /Recipe "broken" is invalid[\s\S]*servings/,
      );
    });
  });
});
