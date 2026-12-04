import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  RecipeSchema,
  RecipeSlugSchema,
  type Recipe,
} from "../domain/recipe/schema";

const RECIPES_DIR = path.join(process.cwd(), "content", "recipes");

export async function getRecipe(slug: string): Promise<Recipe> {
  const parsedSlug = RecipeSlugSchema.safeParse(slug);

  if (!parsedSlug.success) {
    throw new Error(`Invalid recipe slug "${slug}".`);
  }

  const filePath = path.join(
    RECIPES_DIR,
    `${parsedSlug.data}.json`,
  );
  const contents = await readFile(filePath, "utf8");
  const recipe = RecipeSchema.parse(JSON.parse(contents));

  if (recipe.slug !== parsedSlug.data) {
    throw new Error(
      `Recipe slug "${recipe.slug}" does not match the file name "${parsedSlug.data}".`,
    );
  }

  return recipe;
}
