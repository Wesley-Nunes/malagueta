import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  RecipeSchema,
  RecipeSlugSchema,
  type Recipe,
} from "../domain/recipe/schema";

/** The single recipe 0.1.0 serves as the demo meal. */
export const DEMO_RECIPE_SLUG = "oven-baked-fish-steaks-with-vegetables";

const DEFAULT_RECIPES_DIRECTORY = path.join(
  process.cwd(),
  "content",
  "recipes",
);

/**
 * The loader could not obtain recipe content: the slug is invalid, or the file
 * is missing or unreadable. The meal page shows the missing-recipe copy.
 */
export class RecipeNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RecipeNotFoundError";
  }
}

/**
 * The recipe file was read but cannot be used: malformed JSON, a slug that
 * disagrees with the file name, or a schema violation. The meal page shows the
 * validation detail.
 */
export class InvalidRecipeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidRecipeError";
  }
}

function isFileNotFound(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "ENOENT"
  );
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function displayPath(filePath: string): string {
  return path.relative(process.cwd(), filePath) || filePath;
}

/**
 * Loads and validates the recipe stored at `content/recipes/<slug>.json`.
 *
 * `recipesDirectory` exists so tests can point the loader at a fixture
 * directory; application code uses the default.
 */
export async function getRecipe(
  slug: string,
  recipesDirectory: string = DEFAULT_RECIPES_DIRECTORY,
): Promise<Recipe> {
  const parsedSlug = RecipeSlugSchema.safeParse(slug);

  if (!parsedSlug.success) {
    throw new RecipeNotFoundError(
      `Invalid recipe slug "${slug}". Slugs use lowercase letters, digits and single hyphens, for example "oven-baked-fish-steaks".`,
    );
  }

  const recipeSlug = parsedSlug.data;
  const fileName = `${recipeSlug}.json`;
  const directory = path.resolve(recipesDirectory);
  // RecipeSlugSchema rejects "/", "." and "..", so the slug cannot escape
  // the recipes directory; it is the traversal guard.
  const filePath = path.resolve(directory, fileName);
  const fileLabel = displayPath(filePath);
  let contents: string;

  try {
    contents = await readFile(filePath, "utf8");
  } catch (error) {
    if (isFileNotFound(error)) {
      throw new RecipeNotFoundError(
        `Recipe "${recipeSlug}" was not found at ${fileLabel}. Create the file or check the slug.`,
      );
    }

    throw new RecipeNotFoundError(
      `Recipe "${recipeSlug}" could not be read at ${fileLabel}: ${errorMessage(error)}`,
    );
  }

  let data: unknown;

  try {
    data = JSON.parse(contents) as unknown;
  } catch (error) {
    throw new InvalidRecipeError(
      `Recipe "${recipeSlug}" is not valid JSON (${fileLabel}): ${errorMessage(error)}. Fix the syntax and try again.`,
    );
  }

  const declaredSlug =
    typeof data === "object" && data !== null && "slug" in data
      ? (data as { slug?: unknown }).slug
      : undefined;

  if (typeof declaredSlug === "string" && declaredSlug !== recipeSlug) {
    throw new InvalidRecipeError(
      `Recipe file "${fileName}" declares slug "${declaredSlug}". The slug field must match the file name.`,
    );
  }

  const result = RecipeSchema.safeParse(data);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => {
        const field =
          issue.path.length > 0 ? issue.path.map(String).join(".") : "recipe";

        return `- ${field}: ${issue.message}`;
      })
      .join("\n");

    throw new InvalidRecipeError(
      `Recipe "${recipeSlug}" is invalid (${fileLabel}):\n${details}`,
    );
  }

  return result.data;
}
