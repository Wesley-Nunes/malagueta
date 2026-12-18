"use client";

import { useCallback, useSyncExternalStore } from "react";

import {
  getPlanProgressSnapshot,
  getServerPlanProgressSnapshot,
  setPlanProgress,
  subscribePlanProgress,
} from "@/app/lib/plan-progress";

type UsePlanProgress = {
  completed: ReadonlySet<string>;
  completedAt: string | null;
  setActionCompleted: (
    key: string,
    checked: boolean,
    checkedAt: Date,
  ) => void;
  resetProgress: () => void;
};

export function usePlanProgress(
  storageKey: string,
  knownKeys: ReadonlySet<string>,
): UsePlanProgress {
  const subscribe = useCallback(
    (listener: () => void) =>
      subscribePlanProgress(storageKey, listener),
    [storageKey],
  );
  const getSnapshot = useCallback(
    () => getPlanProgressSnapshot(storageKey, knownKeys),
    [knownKeys, storageKey],
  );
  const progress = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerPlanProgressSnapshot,
  );
  const setActionCompleted = useCallback(
    (key: string, checked: boolean, checkedAt: Date) => {
      const current = getPlanProgressSnapshot(storageKey, knownKeys);

      if (current.completed.has(key) === checked) {
        return;
      }

      const completed = new Set(current.completed);

      if (checked) {
        completed.add(key);
      } else {
        completed.delete(key);
      }

      setPlanProgress(storageKey, {
        completed,
        completedAt:
          completed.size === knownKeys.size ? checkedAt.toISOString() : null,
      });
    },
    [knownKeys, storageKey],
  );
  const resetProgress = useCallback(() => {
    setPlanProgress(storageKey, {
      completed: new Set(),
      completedAt: null,
    });
  }, [storageKey]);

  return {
    completed: progress.completed,
    completedAt: progress.completedAt,
    setActionCompleted,
    resetProgress,
  };
}
