import { describe, expect, it } from "vitest";

import { formatDuration } from "./duration";

describe("formatDuration", () => {
  it("formats whole minutes below an hour", () => {
    expect(formatDuration(10)).toBe("10 min");
    expect(formatDuration(0)).toBe("0 min");
  });

  it("formats hours with an optional minute remainder", () => {
    expect(formatDuration(60)).toBe("1 h");
    expect(formatDuration(95)).toBe("1 h 35 min");
  });
});
