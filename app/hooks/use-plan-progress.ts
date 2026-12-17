"use client";

import { useCallback, useSyncExternalStore } from "react";

import {
  getPlanProgressSnapshot,
  getServerPlanProgressSnapshot,
  setPlanProgress,
  subscribePlanProgress,
} from "@/app/lib/plan-progress";

type PlanProgress = {
  completed: ReadonlySet<string>;
  setActionCompleted: (key: string, checked: boolean) => void;
  resetProgress: () => void;
};

export function usePlanProgress(
  storageKey: string,
  knownKeys: ReadonlySet<string>,
): PlanProgress {
  const subscribe = useCallback(
    (listener: () => void) =>
      subscribePlanProgress(storageKey, listener),
    [storageKey],
  );
  const getSnapshot = useCallback(
    () => getPlanProgressSnapshot(storageKey, knownKeys),
    [knownKeys, storageKey],
  );
  const completed = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerPlanProgressSnapshot,
  );
  const setActionCompleted = useCallback(
    (key: string, checked: boolean) => {
      const current = getPlanProgressSnapshot(storageKey, knownKeys);

      if (current.has(key) === checked) {
        return;
      }

      const next = new Set(current);

      if (checked) {
        next.add(key);
      } else {
        next.delete(key);
      }

      setPlanProgress(storageKey, next);
    },
    [knownKeys, storageKey],
  );
  const resetProgress = useCallback(() => {
    setPlanProgress(storageKey, new Set());
  }, [storageKey]);

  return { completed, setActionCompleted, resetProgress };
}
