import type { ReactElement, ReactNode } from "react";

type PlanLayoutProps = {
  children: ReactNode;
  topbar: ReactNode;
};

/*
 * The plan topbar reads the serve query. Layouts cannot receive searchParams,
 * so the `@topbar` slot page renders it on the server for each request.
 */
export const instant = false;

export default function PlanLayout({
  children,
  topbar,
}: PlanLayoutProps): ReactElement {
  return (
    <>
      {topbar}
      <main className="mx-auto w-full max-w-[var(--size-page-max)] px-4 pb-8 pt-4 tablet:px-6 tablet:pt-6 desktop:px-0 desktop:pt-6">
        {children}
      </main>
    </>
  );
}
