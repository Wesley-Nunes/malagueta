import type { ReactElement } from "react";

import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PlanPage } from "@/app/components/plan/plan-page";

import { readServeTimeParam } from "@/app/lib/serve-time";

type PlanRouteProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export const metadata: Metadata = {
  title: "Plan",
};

export default async function PlanRoute({
  params,
  searchParams,
}: PlanRouteProps): Promise<ReactElement> {
  const { slug } = await params;
  const query = await searchParams;
  const serveTime = readServeTimeParam(query.serve);

  if (serveTime === null) {
    redirect(`/meals/${slug}`);
  }

  return <PlanPage slug={slug} serveTime={serveTime} />;
}
