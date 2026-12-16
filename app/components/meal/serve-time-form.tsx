"use client";

import {
  useEffect,
  useState,
  type ReactElement,
  type SubmitEvent,
} from "react";

import { useRouter } from "next/navigation";

import { ServeTimeField } from "./serve-time-field";

import { buttonClassName } from "@/app/lib/button-styles";
import { countLabel } from "@/app/lib/count-label";
import {
  INVALID_SERVE_TIME_MESSAGE,
  isValidServeTime,
} from "@/app/lib/serve-time";

type ServeTimeFormProps = {
  slug: string;
  servings: number;
  initialServeTime: string;
};

// 0.1.0 serves the single recipe as the meal.
const RECIPE_COUNT = 1;

const PRIMARY_BUTTON_CLASS = `${buttonClassName("primary")} px-5`;

export function ServeTimeForm({
  slug,
  servings,
  initialServeTime,
}: ServeTimeFormProps): ReactElement {
  const router = useRouter();
  const [serveTime, setServeTime] = useState(initialServeTime);
  const valid = isValidServeTime(serveTime);

  useEffect(() => {
    if (window.location.hash === "#serve-time") {
      document.getElementById("serve-time")?.focus();
    }
  }, []);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (!valid) {
      return;
    }

    router.push(`/meals/${slug}/plan?serve=${serveTime}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full shrink-0 tablet:w-[320px] desktop:flex desktop:w-[520px] desktop:items-center desktop:gap-3"
    >
      <div className="w-full desktop:w-[320px]">
        <ServeTimeField
          id="serve-time"
          value={serveTime}
          invalid={!valid}
          onChange={setServeTime}
        />
      </div>
      <div className="mt-3 hidden tablet:block desktop:mt-0 desktop:w-[148px]">
        <button
          type="submit"
          disabled={!valid}
          className={`w-full ${PRIMARY_BUTTON_CLASS}`}
        >
          Generate plan
        </button>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 flex h-[88px] items-center justify-between gap-4 border-t border-border-subtle bg-surface px-4 tablet:hidden">
        <div className="min-w-0">
          <p className="type-label-md text-ink">
            {valid ? `Serve ${serveTime}` : "Fix the serve time"}
          </p>
          <p className="type-body-sm text-ink-secondary">
            {valid
              ? `${countLabel(RECIPE_COUNT, "recipe")} · ${countLabel(
                  servings,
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
