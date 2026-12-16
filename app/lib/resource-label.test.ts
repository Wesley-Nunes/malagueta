import { describe, expect, it } from "vitest";

import { formatResourceIds, formatResources } from "./resource-label";

describe("resource labels", () => {
  it("puts hands-on first and joins multiple resources with +", () => {
    expect(formatResourceIds(["bowl", "cook"])).toBe("Hands-on + Bowl");
    expect(formatResourceIds(["oven", "burner"])).toBe("Oven + Burner");
  });

  it("reads Waiting when an action consumes no resource", () => {
    expect(formatResourceIds([])).toBe("Waiting");
    expect(formatResources([])).toBe("Waiting");
  });

  it("maps resource demands in order", () => {
    expect(
      formatResources([
        { resource: "cook", units: 1 },
        { resource: "bowl", units: 1 },
      ]),
    ).toBe("Hands-on + Bowl");
  });
});
