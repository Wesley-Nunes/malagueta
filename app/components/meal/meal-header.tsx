"use client";

import { useEffect, useState, type FormEvent, type ReactElement } from "react";
import { useRouter } from "next/navigation";
import type { Recipe } from "@/domain/recipe/schema";
import { buttonClassName } from "@/app/components/button-styles";
import { countLabel } from "@/app/lib/count-label";
import {
  INVALID_SERVE_TIME_MESSAGE,
  isValidServeTime,
} from "@/app/lib/serve-time";
import { ServeTimeField } from "./serve-time-field";

type MealHeaderProps = {
  recipe: Recipe;
  initialServeTime: string;
};

// 0.1.0 serves the single recipe as the meal.
const RECIPE_COUNT = 1;

const PRIMARY_BUTTON_CLASS = `${buttonClassName("primary")} px-5`;

export function MealHeader({
  recipe,
  initialServeTime,
}: MealHeaderProps): ReactElement {
  const router = useRouter();
  const [serveTime, setServeTime] = useState(initialServeTime);
  const valid = isValidServeTime(serveTime);

  useEffect(() => {
    if (window.location.hash === "#serve-time") {
      document.getElementById("serve-time")?.focus();
    }
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (!valid) {
      return;
    }

    router.push(`/meals/${recipe.slug}/plan?serve=${serveTime}`);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <header className="flex flex-col gap-2 tablet:flex-row tablet:items-start tablet:gap-8 desktop:gap-12">
        <div className="min-w-0 flex-1">
          <p className="type-eyebrow text-ink-secondary">MEAL</p>
          <h1 className="type-h1 mt-2 text-ink tablet:type-display-sm desktop:type-display-lg">
            {recipe.name}
          </h1>
          <p className="type-body-sm mt-2 text-ink-secondary">
            {`Serves ${recipe.servings} · ${countLabel(RECIPE_COUNT, "recipe")}`}
            {valid ? (
              <span className="hidden tablet:inline">
                {` · Serve ${serveTime}`}
              </span>
            ) : null}
          </p>
        </div>
        <div className="w-full shrink-0 tablet:w-[320px] desktop:flex desktop:w-[520px] desktop:items-center desktop:gap-3">
          <div className="w-full desktop:w-[320px]">
            <ServeTimeField
              id="serve-time"
              value={serveTime}
              invalid={!valid}
              onChange={setServeTime}
            />
          </div>
          <button
            type="submit"
            disabled={!valid}
            className={`mt-3 hidden w-full shrink-0 tablet:inline-flex desktop:mt-0 desktop:w-[148px] ${PRIMARY_BUTTON_CLASS}`}
          >
            Generate plan
          </button>
        </div>
      </header>

      <div className="fixed inset-x-0 bottom-0 z-20 flex h-[88px] items-center justify-between gap-4 border-t border-border-subtle bg-surface px-4 tablet:hidden">
        <div className="min-w-0">
          <p className="type-label-md text-ink">
            {valid ? `Serve ${serveTime}` : "Fix the serve time"}
          </p>
          <p className="type-body-sm text-ink-secondary">
            {valid
              ? `${countLabel(RECIPE_COUNT, "recipe")} · ${countLabel(
                  recipe.servings,
                  "serving",
                )}`
              : INVALID_SERVE_TIME_MESSAGE}
          </p>
        </div>
        <button
          type="submit"
          disabled={!valid}
          className={`min-w-[148px] shrink-0 ${PRIMARY_BUTTON_CLASS}`}
        >
          Generate plan
        </button>
      </div>
    </form>
  );
}
