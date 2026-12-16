import { describe, expect, it } from "vitest";

import {
  formatClockTime,
  formatEarliestServeTime,
  isValidServeTime,
  readServeTimeParam,
  serveTimeToDate,
} from "./serve-time";

describe("serve time parsing", () => {
  it("accepts every 24-hour HH:MM value", () => {
    expect(isValidServeTime("00:00")).toBe(true);
    expect(isValidServeTime("19:30")).toBe(true);
    expect(isValidServeTime("23:59")).toBe(true);
  });

  it("rejects malformed or out-of-range values instead of clamping", () => {
    for (const value of [
      "",
      "9:00",
      "19:60",
      "24:00",
      "25:00",
      "19:30:00",
      " 19:30",
      "19:30 ",
      "abcd",
    ]) {
      expect(isValidServeTime(value), value).toBe(false);
    }
  });

  it("builds a date on the reference day and returns null for invalid input", () => {
    const reference = new Date(2026, 11, 13, 18, 30, 15, 500);
    const serve = serveTimeToDate("19:23", reference);

    expect(serve).not.toBeNull();
    expect(serve?.getFullYear()).toBe(2026);
    expect(serve?.getMonth()).toBe(11);
    expect(serve?.getDate()).toBe(13);
    expect(serve?.getHours()).toBe(19);
    expect(serve?.getMinutes()).toBe(23);
    expect(serve?.getSeconds()).toBe(0);
    expect(serve?.getMilliseconds()).toBe(0);
    expect(serveTimeToDate("25:00", reference)).toBeNull();
  });

  it("rolls an already-passed clock time to the next day", () => {
    const reference = new Date(2026, 11, 13, 22, 40, 30);
    const serve = serveTimeToDate("00:00", reference);

    expect(serve?.getFullYear()).toBe(2026);
    expect(serve?.getMonth()).toBe(11);
    expect(serve?.getDate()).toBe(14);
    expect(serve?.getHours()).toBe(0);
    expect(serve?.getMinutes()).toBe(0);
  });

  it("keeps a clock time equal to the reference instant on the same day", () => {
    const reference = new Date(2026, 11, 13, 22, 40, 0, 0);
    const serve = serveTimeToDate("22:40", reference);

    expect(serve?.getDate()).toBe(13);
    expect(serve?.getHours()).toBe(22);
    expect(serve?.getMinutes()).toBe(40);
  });

  it("reads only a single valid serve query value", () => {
    expect(readServeTimeParam("19:30")).toBe("19:30");
    expect(readServeTimeParam("25:00")).toBeNull();
    expect(readServeTimeParam(undefined)).toBeNull();
    expect(readServeTimeParam(["19:30", "20:00"])).toBeNull();
  });
});

describe("clock formatting", () => {
  it("formats clock times with leading zeroes", () => {
    expect(formatClockTime(new Date(2026, 11, 13, 9, 5))).toBe("09:05");
  });

  it("rounds an exact earliest serve time up to the next minute", () => {
    expect(
      formatEarliestServeTime(new Date(2026, 11, 13, 19, 22, 0, 0)),
    ).toBe("19:22");
    expect(
      formatEarliestServeTime(new Date(2026, 11, 13, 19, 22, 0, 1)),
    ).toBe("19:23");
    expect(
      formatEarliestServeTime(new Date(2026, 11, 13, 19, 22, 10, 0)),
    ).toBe("19:23");
  });
});
