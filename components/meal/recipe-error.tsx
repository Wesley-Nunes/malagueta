import type { ReactElement } from "react";

type RecipeErrorProps = {
  title: string;
  message: string;
};

/**
 * `ErrorState` Kind=MissingRecipe/InvalidRecipe. 0.1.0 has no meal composition,
 * so the `Remove recipe` control is intentionally omitted.
 */
export function RecipeError({
  title,
  message,
}: RecipeErrorProps): ReactElement {
  return (
    <section
      aria-labelledby="recipe-error-title"
      className="max-w-[var(--size-error-card-width)] rounded-card border border-border-subtle bg-subtle p-4"
    >
      <h1 id="recipe-error-title" className="type-label-md text-ink">
        {title}
      </h1>
      <p className="type-body-sm mt-2 whitespace-pre-line text-ink-secondary">
        {message}
      </p>
    </section>
  );
}
