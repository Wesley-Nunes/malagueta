import type { ReactElement, ReactNode } from "react";

import { Topbar } from "@/app/components/topbar";

type MealLayoutProps = {
  children: ReactNode;
  topbar: ReactNode;
};

/*
 * The topbar context depends on the route: servings on the meal, serve time on
 * the plan (from the query). Layouts cannot read searchParams, so the
 * `@topbar` slot supplies the context while the layout owns the topbar.
 */
export const instant = false;

export default function MealLayout({
  children,
  topbar,
}: MealLayoutProps): ReactElement {
  return (
    <>
      <Topbar context={topbar} />
      <main className="mx-auto w-full max-w-[var(--size-page-max)] px-4 tablet:px-6 desktop:px-0">
        {children}
      </main>
    </>
  );
}
