import { describe, expect, it } from "vitest";

import {
  parsePlanProgress,
  planProgressStorageKey,
  serializePlanProgress,
} from "./plan-progress";

import type { Plan } from "@/domain/plan/generate-plan";

const KNOWN_KEYS = new Set(["recipe:pat-fish-dry", "recipe:season-fish"]);

describe("plan progress storage", () => {
  it("round-trips completed action keys", () => {
    const completed = new Set(["recipe:pat-fish-dry"]);

    expect(parsePlanProgress(serializePlanProgress(completed), KNOWN_KEYS)).toEqual(
      completed,
    );
  });

  it("returns an empty set without stored progress", () => {
    expect(parsePlanProgress(null, KNOWN_KEYS)).toEqual(new Set());
  });

  it("ignores malformed JSON and non-string arrays", () => {
    expect(parsePlanProgress("{", KNOWN_KEYS)).toEqual(new Set());
    expect(parsePlanProgress("{\"done\":true}", KNOWN_KEYS)).toEqual(new Set());
    expect(parsePlanProgress("[1, 2]", KNOWN_KEYS)).toEqual(new Set());
  });

  it("drops stale keys from another recipe or plan", () => {
    const raw = JSON.stringify([
      "recipe:pat-fish-dry",
      "other-recipe:pat-fish-dry",
      "recipe:removed-action",
    ]);

    expect(parsePlanProgress(raw, KNOWN_KEYS)).toEqual(
      new Set(["recipe:pat-fish-dry"]),
    );
  });

  it("keys progress by recipe and planned start", () => {
    const first: Plan = {
      start: new Date(2026, 11, 13, 18, 37),
      serveTime: new Date(2026, 11, 13, 19, 30),
      entries: [],
    };
    const second: Plan = {
      ...first,
      start: new Date(2026, 11, 13, 18, 38),
    };

    expect(planProgressStorageKey("fish", first)).toBe(
      `malagueta:plan-progress:v1:fish:${first.start.toISOString()}`,
    );
    expect(planProgressStorageKey("fish", second)).not.toBe(
      planProgressStorageKey("fish", first),
    );
    expect(planProgressStorageKey("fish", first)).not.toBe(
      planProgressStorageKey("soup", first),
    );
  });
});
