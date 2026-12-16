import type { TimeRange } from "./windows.js";

const MINUTE_MS = 60 * 1000;
const QUARTER_HOUR_MS = 15 * MINUTE_MS;
const SHORTEST_MINUTES = 30;
const LONGEST_MINUTES = 8 * 60;

export function isQuarterHour(instant: string): boolean {
  return Date.parse(instant) % QUARTER_HOUR_MS === 0;
}

export function checkDuration(
  range: TimeRange,
  now: string,
): "end_before_start" | "not_quarter_hour" | "invalid_duration" | "start_in_past" | null {
  const start = Date.parse(range.start);
  const end = Date.parse(range.end);
  if (end <= start) return "end_before_start";
  if (!isQuarterHour(range.start) || !isQuarterHour(range.end)) return "not_quarter_hour";
  const minutes = (end - start) / MINUTE_MS;
  if (minutes < SHORTEST_MINUTES || minutes > LONGEST_MINUTES) return "invalid_duration";
  if (start <= Date.parse(now)) return "start_in_past";
  return null;
}
