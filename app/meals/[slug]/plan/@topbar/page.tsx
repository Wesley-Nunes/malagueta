import type { ReactElement } from "react";

import { Topbar } from "@/app/components/topbar";

import { readServeTimeParam } from "@/app/lib/serve-time";

type PlanTopbarPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function PlanTopbarPage({
  searchParams,
}: PlanTopbarPageProps): Promise<ReactElement> {
  const query = await searchParams;
  const serveTime = readServeTimeParam(query.serve);

  return (
    <Topbar context={serveTime === null ? undefined : `Serve ${serveTime}`} />
  );
}
