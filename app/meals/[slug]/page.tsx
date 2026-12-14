import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";
import { MealPage, MealPageShell } from "@/components/meal/meal-page";
import { DEMO_RECIPE_SLUG } from "@/lib/recipes";

type MealRouteProps = {
  params: Promise<{ slug: string }>;
};

export const metadata: Metadata = {
  title: "Meal",
};

export function generateStaticParams(): Array<{ slug: string }> {
  return [{ slug: DEMO_RECIPE_SLUG }];
}

export default function MealRoute({ params }: MealRouteProps): ReactElement {
  return (
    <Suspense fallback={<MealPageShell />}>
      <MealPage params={params} />
    </Suspense>
  );
}
