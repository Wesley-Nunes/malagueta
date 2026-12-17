import { z } from "zod";

import type { Plan } from "@/domain/plan/generate-plan";

const StoredProgressSchema = z.array(z.string());
const EMPTY_PROGRESS: ReadonlySet<string> = new Set();
const progressCache = new Map<string, ReadonlySet<string>>();
const progressListeners = new Map<string, Set<() => void>>();

export const PLAN_RESET_CONFIRM =
  "Reset this plan? This clears action progress.";

export function planProgressStorageKey(slug: string, plan: Plan): string {
  return `malagueta:plan-progress:v1:${slug}:${plan.start.toISOString()}`;
}

export function parsePlanProgress(
  raw: string | null,
  knownKeys: ReadonlySet<string>,
): Set<string> {
  if (raw === null) {
    return new Set();
  }

  let json: unknown;

  try {
    json = JSON.parse(raw);
  } catch {
    return new Set();
  }

  const parsed = StoredProgressSchema.safeParse(json);

  if (!parsed.success) {
    return new Set();
  }

  return new Set(parsed.data.filter((key) => knownKeys.has(key)));
}

export function serializePlanProgress(
  completed: ReadonlySet<string>,
): string {
  return JSON.stringify([...completed]);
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
): ReadonlySet<string> {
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

export function getServerPlanProgressSnapshot(): ReadonlySet<string> {
  return EMPTY_PROGRESS;
}

export function setPlanProgress(
  storageKey: string,
  completed: ReadonlySet<string>,
): void {
  progressCache.set(storageKey, completed);

  try {
    window.localStorage.setItem(
      storageKey,
      serializePlanProgress(completed),
    );
  } catch {
    // Storage can be unavailable or full; the plan still works in memory.
  }

  notifyProgressListeners(storageKey);
}
