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
