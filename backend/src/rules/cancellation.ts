import type { BookingStatus } from "./bookable.js";
import { percentOf } from "./money.js";

const FREE_UNTIL_BEFORE_START_MS = 2 * 60 * 60 * 1000;
const LATE_FEE_PERCENT = 50;

export function checkCancellation(
  booking: { status: BookingStatus; start: string },
  now: string,
): "not_booked" | "already_started" | null {
  if (booking.status !== "booked") return "not_booked";
  if (Date.parse(now) >= Date.parse(booking.start)) return "already_started";
  return null;
}

export function cancellationFeeCents(booking: { start: string; pricePreviewCents: number }, now: string): number {
  const isFree = Date.parse(booking.start) - Date.parse(now) >= FREE_UNTIL_BEFORE_START_MS;
  return isFree ? 0 : percentOf(booking.pricePreviewCents, LATE_FEE_PERCENT);
}
