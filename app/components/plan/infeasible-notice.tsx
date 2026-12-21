import type { ReactElement } from "react";

import Link from "next/link";

import { buttonClassName } from "@/app/lib/button-styles";

type InfeasibleNoticeProps = {
  slug: string;
  requestedServeTime: string;
  earliestServeTime: string;
};

const PRIMARY_LINK_CLASS = `${buttonClassName(
  "primary",
)} min-w-[106px] px-4 tablet:min-w-[116px]`;
const QUIET_LINK_CLASS = `${buttonClassName(
  "quiet",
)} min-w-[160px] px-4 tablet:min-w-[184px]`;

export function InfeasibleNotice({
  slug,
  requestedServeTime,
  earliestServeTime,
}: InfeasibleNoticeProps): ReactElement {
  return (
    <>
      <section
        aria-labelledby="infeasible-title"
        className="w-full max-w-[480px] rounded-card border border-border-subtle bg-subtle p-4 tablet:min-h-[240px]"
      >
        <p className="type-eyebrow text-urgent">CONFLICT</p>
        <h2 id="infeasible-title" className="type-h3 mt-3 text-ink">
          {`This meal can't be ready by ${requestedServeTime}`}
        </h2>
        <p className="type-body-md mt-3 text-ink-secondary">
          {`The earliest feasible serve time is ${earliestServeTime}.`}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <Link
            href={`/meals/${slug}/plan?serve=${earliestServeTime}`}
            className={PRIMARY_LINK_CLASS}
          >
            {`Use ${earliestServeTime}`}
          </Link>
          <Link
            href={`/meals/${slug}?serve=${requestedServeTime}#serve-time`}
            className={QUIET_LINK_CLASS}
          >
            Change serve time
          </Link>
        </div>
      </section>
      <p className="type-body-sm mt-7 text-ink-secondary tablet:mt-[30px]">
        <span className="tablet:hidden">
          Adjust the serve time or the recipes to build a plan.
        </span>
        <span className="hidden tablet:inline">
          {`Nothing has been scheduled. Change the serve time to ${earliestServeTime} or later, or remove a recipe.`}
        </span>
      </p>
    </>
  );
}
