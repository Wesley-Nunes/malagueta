import { z } from "zod";

import type { Plan } from "@/domain/plan/generate-plan";

const StoredProgressSchema = z.union([
  z.array(z.string()),
  z.object({
    completed: z.array(z.string()),
    completedAt: z
      .string()
      .refine((value) => !Number.isNaN(Date.parse(value)))
      .nullable()
      .optional(),
  }),
]);
const EMPTY_PROGRESS: PlanProgress = {
  completed: new Set(),
  completedAt: null,
};
const progressCache = new Map<string, PlanProgress>();
const progressListeners = new Map<string, Set<() => void>>();

export type PlanProgress = {
  completed: ReadonlySet<string>;
  completedAt: string | null;
};

export const PLAN_RESET_CONFIRM =
  "Reset this plan? This clears action progress.";

export function planProgressStorageKey(slug: string, plan: Plan): string {
  return `malagueta:plan-progress:v1:${slug}:${plan.start.toISOString()}`;
}

export function parsePlanProgress(
  raw: string | null,
  knownKeys: ReadonlySet<string>,
): PlanProgress {
  if (raw === null) {
    return EMPTY_PROGRESS;
  }

  let json: unknown;

  try {
    json = JSON.parse(raw);
  } catch {
    return EMPTY_PROGRESS;
  }

  const parsed = StoredProgressSchema.safeParse(json);

  if (!parsed.success) {
    return EMPTY_PROGRESS;
  }

  const stored = Array.isArray(parsed.data)
    ? { completed: parsed.data, completedAt: null }
    : parsed.data;
  const completed = new Set(
    stored.completed.filter((key) => knownKeys.has(key)),
  );
  const completedAt =
    completed.size === knownKeys.size ? (stored.completedAt ?? null) : null;

  return { completed, completedAt };
}

export function serializePlanProgress(progress: PlanProgress): string {
  return JSON.stringify({
    completed: [...progress.completed],
    completedAt: progress.completedAt,
  });
}

function readStoredProgress(storageKey: string): string | null {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function notifyProgressListeners(storageKey: string): void {
  progressListeners.get(storageKey)?.forEach((listener) => listener());
}

export function subscribePlanProgress(
  storageKey: string,
  listener: () => void,
): () => void {
  let listeners = progressListeners.get(storageKey);

  if (listeners === undefined) {
    listeners = new Set();
    progressListeners.set(storageKey, listeners);
  }

  listeners.add(listener);

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0) {
      progressListeners.delete(storageKey);
    }
  };
}

export function getPlanProgressSnapshot(
  storageKey: string,
  knownKeys: ReadonlySet<string>,
): PlanProgress {
  if (typeof window === "undefined") {
    return EMPTY_PROGRESS;
  }

  const cached = progressCache.get(storageKey);

  if (cached !== undefined) {
    return cached;
  }

  const loaded = parsePlanProgress(readStoredProgress(storageKey), knownKeys);

  progressCache.set(storageKey, loaded);

  return loaded;
}

export function getServerPlanProgressSnapshot(): PlanProgress {
  return EMPTY_PROGRESS;
}

export function setPlanProgress(
  storageKey: string,
  progress: PlanProgress,
): void {
  progressCache.set(storageKey, progress);

  try {
    window.localStorage.setItem(
      storageKey,
      serializePlanProgress(progress),
    );
  } catch {
    // Storage can be unavailable or full; the plan still works in memory.
  }

  notifyProgressListeners(storageKey);
}
