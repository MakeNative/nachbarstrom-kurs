import { isActive, windowsOn } from "./rules/bookable.js";
import type { AvailabilityWindow, BookingStatus } from "./rules/bookable.js";
import { dayBounds } from "./rules/local-time.js";
import { overlaps } from "./rules/windows.js";
import type { TimeRange } from "./rules/windows.js";

const QUARTER_HOUR_MS = 15 * 60 * 1000;

export type Busy = TimeRange & { kind: "booking" | "block" };

export type Day = { date: string; start: string; end: string; windows: TimeRange[]; busy: Busy[]; free: TimeRange[] };

function clipped(range: TimeRange, to: TimeRange): TimeRange {
  return {
    start: Date.parse(range.start) > Date.parse(to.start) ? range.start : to.start,
    end: Date.parse(range.end) < Date.parse(to.end) ? range.end : to.end,
  };
}

function isNotEmpty(range: TimeRange): boolean {
  return Date.parse(range.start) < Date.parse(range.end);
}

function without(pieces: TimeRange[], taken: TimeRange): TimeRange[] {
  return pieces.flatMap((piece) => {
    if (!overlaps(piece, taken)) return [piece];
    const before = { start: piece.start, end: taken.start };
    const after = { start: taken.end, end: piece.end };
    return [before, after].filter(isNotEmpty);
  });
}

function firstQuarterHourAfter(instant: string): string {
  return new Date((Math.floor(Date.parse(instant) / QUARTER_HOUR_MS) + 1) * QUARTER_HOUR_MS).toISOString();
}

export function dayView(
  date: string,
  availability: AvailabilityWindow[],
  bookings: (TimeRange & { status: BookingStatus })[],
  blocks: TimeRange[],
  now: string,
): Day {
  const day = dayBounds(date);
  const windows = windowsOn(date, availability);
  const busy: Busy[] = [
    ...bookings.filter((booking) => isActive(booking.status)).map((booking) => ({ ...booking, kind: "booking" as const })),
    ...blocks.map((block) => ({ ...block, kind: "block" as const })),
  ]
    .filter((range) => overlaps(range, day))
    .map((range) => ({ ...clipped(range, day), kind: range.kind }))
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  const ahead = { start: firstQuarterHourAfter(now), end: day.end };
  let free = windows.filter((window) => overlaps(window, ahead)).map((window) => clipped(window, ahead));
  for (const taken of busy) free = without(free, taken);
  return { date, start: day.start, end: day.end, windows, busy, free };
}
