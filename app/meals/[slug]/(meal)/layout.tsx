import type { ReactElement, ReactNode } from "react";

import { Topbar } from "@/app/components/topbar";

import { getCachedRecipe } from "@/app/lib/recipe-cache";

type MealLayoutProps = {
  params: Promise<{ slug: string }>;
  children: ReactNode;
};

/*
 * The topbar context is read from the recipe file, so the route is allowed to
 * block while the segment prerenders; there is no instant client navigation
 * into it (the only entry is the server redirect from `/`).
 */
export const instant = false;

async function topbarContext(slug: string): Promise<string | undefined> {
  try {
    const recipe = await getCachedRecipe(slug);

    return `Serves ${recipe.servings}`;
  } catch {
    return undefined;
  }
}

export default async function MealLayout({
  params,
  children,
}: MealLayoutProps): Promise<ReactElement> {
  const { slug } = await params;
  const context = await topbarContext(slug);

  return (
    <>
      <Topbar context={context} />
      <main className="mx-auto w-full max-w-[var(--size-page-max)] px-4 pb-[104px] pt-4 tablet:px-6 tablet:pb-16 tablet:pt-6 desktop:px-0 desktop:pt-8">
        {children}
      </main>
    </>
  );
}
