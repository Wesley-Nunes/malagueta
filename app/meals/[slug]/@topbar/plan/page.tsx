import type { ReactElement } from "react";

import { readServeTimeParam } from "@/app/lib/serve-time";

type PlanTopbarPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function PlanTopbarPage({
  searchParams,
}: PlanTopbarPageProps): Promise<ReactElement | null> {
  const query = await searchParams;
  const serveTime = readServeTimeParam(query.serve);

  if (serveTime === null) {
    return null;
  }

  return <>{`Serve ${serveTime}`}</>;
}
