import type { Metadata } from "next";
import type { ReactElement } from "react";
import { MealPage } from "@/app/components/meal/meal-page";
import { DEMO_RECIPE_SLUG } from "@/app/lib/recipes";

type MealRouteProps = {
  params: Promise<{ slug: string }>;
};

export const metadata: Metadata = {
  title: "Meal",
};

export function generateStaticParams(): Array<{ slug: string }> {
  return [{ slug: DEMO_RECIPE_SLUG }];
}

export default async function MealRoute({
  params,
}: MealRouteProps): Promise<ReactElement> {
  return <MealPage params={params} />;
}
