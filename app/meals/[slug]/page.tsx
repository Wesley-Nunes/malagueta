import type { ReactElement } from "react";

import type { Metadata } from "next";

import { MealPage } from "@/app/components/meal/meal-page";

import { DEMO_RECIPE_SLUG } from "@/app/lib/recipes";
import { DEFAULT_SERVE_TIME, readServeTimeParam } from "@/app/lib/serve-time";

type MealRouteProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export const metadata: Metadata = {
  title: "Meal",
};

export function generateStaticParams(): Array<{ slug: string }> {
  return [{ slug: DEMO_RECIPE_SLUG }];
}

export default async function MealRoute({
  params,
  searchParams,
}: MealRouteProps): Promise<ReactElement> {
  const query = await searchParams;
  const serveTime = readServeTimeParam(query.serve) ?? DEFAULT_SERVE_TIME;

  return (
    <div className="pb-[104px] pt-4 tablet:pb-16 tablet:pt-6 desktop:pt-8">
      <MealPage params={params} initialServeTime={serveTime} />
    </div>
  );
}
