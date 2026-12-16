import { localDate, toUtc, weekdayOf } from "./local-time.js";
import { contains, overlaps } from "./windows.js";
import type { TimeRange } from "./windows.js";

export type BookingStatus = "booked" | "cancelled" | "completed";

export type AvailabilityWindow = { weekday: number; start: string; end: string };

export function isActive(status: BookingStatus): boolean {
  return status === "booked" || status === "completed";
}

export function windowsOn(date: string, availability: AvailabilityWindow[]): TimeRange[] {
  const weekday = weekdayOf(date);
  return availability
    .filter((window) => window.weekday === weekday)
    .map((window) => ({ start: toUtc(date, window.start), end: toUtc(date, window.end) }))
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}

export function checkBookable(
  range: TimeRange,
  availability: AvailabilityWindow[],
  bookings: (TimeRange & { status: BookingStatus })[],
  blocks: TimeRange[],
): "outside_availability" | "blocked" | "overlap" | null {
  const windows = windowsOn(localDate(range.start), availability);
  if (!windows.some((window) => contains(window, range))) return "outside_availability";
  if (blocks.some((block) => overlaps(block, range))) return "blocked";
  if (bookings.some((booking) => isActive(booking.status) && overlaps(booking, range))) return "overlap";
  return null;
}
