import { z } from "zod";

const SERVE_TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const ServeTimeSchema = z.string().regex(SERVE_TIME_PATTERN);

export const DEFAULT_SERVE_TIME = "19:00";
export const INVALID_SERVE_TIME_MESSAGE =
  "Enter a time between 00:00 and 23:59.";

export function isValidServeTime(value: string): boolean {
  return ServeTimeSchema.safeParse(value).success;
}

/**
 * Builds the next occurrence of the serve time. A clock time that has already
 * passed on the reference day means the following day, so a late-evening
 * request for 00:00 plans tomorrow's midnight instead of a past conflict.
 * Returns null for malformed input instead of clamping or guessing.
 */
export function serveTimeToDate(value: string, reference: Date): Date | null {
  if (!isValidServeTime(value)) {
    return null;
  }

  const match = /^(\d{2}):(\d{2})$/.exec(value);

  if (!match) {
    return null;
  }

  const date = new Date(reference.getTime());
  date.setHours(Number(match[1]), Number(match[2]), 0, 0);

  if (date.getTime() < reference.getTime()) {
    date.setDate(date.getDate() + 1);
  }

  return date;
}

export function formatClockTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
}

/**
 * Formats an exact earliest feasible time for the `HH:MM` URL contract.
 * Rounding up keeps the accepted time feasible when the exact value has
 * seconds or milliseconds.
 */
export function formatEarliestServeTime(date: Date): string {
  const rounded = new Date(date.getTime());
  const hasPartialMinute =
    rounded.getSeconds() !== 0 || rounded.getMilliseconds() !== 0;

  rounded.setSeconds(0, 0);

  if (hasPartialMinute) {
    rounded.setMinutes(rounded.getMinutes() + 1);
  }

  return formatClockTime(rounded);
}

export function readServeTimeParam(
  value: string | string[] | undefined,
): string | null {
  if (typeof value !== "string" || !isValidServeTime(value)) {
    return null;
  }

  return value;
}
