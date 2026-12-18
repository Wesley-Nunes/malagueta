import { describe, expect, it } from "vitest";

import {
  parsePlanProgress,
  planProgressStorageKey,
  serializePlanProgress,
} from "./plan-progress";

import type { Plan } from "@/domain/plan/generate-plan";

const KNOWN_KEYS = new Set(["recipe:pat-fish-dry", "recipe:season-fish"]);

describe("plan progress storage", () => {
  it("round-trips completed action keys and the completion time", () => {
    const completedAt = "2026-12-13T18:45:00.000Z";
    const progress = {
      completed: new Set(["recipe:pat-fish-dry", "recipe:season-fish"]),
      completedAt,
    };

    expect(
      parsePlanProgress(serializePlanProgress(progress), KNOWN_KEYS),
    ).toEqual(progress);
  });

  it("returns empty progress without stored progress", () => {
    expect(parsePlanProgress(null, KNOWN_KEYS)).toEqual({
      completed: new Set(),
      completedAt: null,
    });
  });

  it("accepts the legacy completed-key array without a completion time", () => {
    expect(
      parsePlanProgress(
        JSON.stringify(["recipe:pat-fish-dry", "recipe:season-fish"]),
        KNOWN_KEYS,
      ),
    ).toEqual({
      completed: new Set(["recipe:pat-fish-dry", "recipe:season-fish"]),
      completedAt: null,
    });
  });

  it("ignores malformed JSON and invalid records", () => {
    expect(parsePlanProgress("{", KNOWN_KEYS)).toEqual({
      completed: new Set(),
      completedAt: null,
    });
    expect(parsePlanProgress("{\"done\":true}", KNOWN_KEYS)).toEqual({
      completed: new Set(),
      completedAt: null,
    });
    expect(parsePlanProgress("[1, 2]", KNOWN_KEYS)).toEqual({
      completed: new Set(),
      completedAt: null,
    });
    expect(
      parsePlanProgress(
        JSON.stringify({
          completed: ["recipe:pat-fish-dry"],
          completedAt: "not-a-date",
        }),
        KNOWN_KEYS,
      ),
    ).toEqual({
      completed: new Set(),
      completedAt: null,
    });
  });

  it("drops stale keys and a completion time that no longer applies", () => {
    const raw = JSON.stringify({
      completed: [
        "recipe:pat-fish-dry",
        "other-recipe:pat-fish-dry",
        "recipe:removed-action",
      ],
      completedAt: "2026-12-13T18:45:00.000Z",
    });

    expect(parsePlanProgress(raw, KNOWN_KEYS)).toEqual({
      completed: new Set(["recipe:pat-fish-dry"]),
      completedAt: null,
    });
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
