import { isActive } from "./bookable.js";
import type { BookingStatus } from "./bookable.js";
import { isQuarterHour } from "./duration.js";
import { overlaps } from "./windows.js";
import type { TimeRange } from "./windows.js";

export function checkBlock(
  range: TimeRange,
  bookings: (TimeRange & { status: BookingStatus })[],
  now: string,
): "end_before_start" | "not_quarter_hour" | "start_in_past" | "overlap" | null {
  const start = Date.parse(range.start);
  if (Date.parse(range.end) <= start) return "end_before_start";
  if (!isQuarterHour(range.start) || !isQuarterHour(range.end)) return "not_quarter_hour";
  if (start <= Date.parse(now)) return "start_in_past";
  if (bookings.some((booking) => isActive(booking.status) && overlaps(booking, range))) return "overlap";
  return null;
}
