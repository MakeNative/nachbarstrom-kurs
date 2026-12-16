import type { BookingStatus } from "./bookable.js";
import { hasAtMostThreeDecimals, kwhTimesCents, percentOf } from "./money.js";
import { MAX_KWH } from "./price-preview.js";

const MINUTE_MS = 60 * 1000;
const GRACE_MS = 15 * MINUTE_MS;
const PLATFORM_FEE_PERCENT = 15;

export type CompletionInput = { chargedKwh: number; chargingEndedAt: string; unpluggedAt: string };

export type Completion = CompletionInput & {
  idleMinutes: number;
  chargingPriceCents: number;
  idleFeeCents: number;
  platformFeeCents: number;
  payoutCents: number;
  totalCents: number;
};

export function isValidChargedKwh(kwh: number): boolean {
  return kwh >= 0 && kwh <= MAX_KWH && hasAtMostThreeDecimals(kwh);
}

export function billedIdleMinutes(chargingEndedAt: string, unpluggedAt: string): number {
  const idleAfterGraceMs = Date.parse(unpluggedAt) - Date.parse(chargingEndedAt) - GRACE_MS;
  return Math.ceil(Math.max(0, idleAfterGraceMs) / MINUTE_MS);
}

export function checkCompletion(
  booking: { status: BookingStatus; start: string },
  input: CompletionInput,
  now: string,
): "not_booked" | "invalid_input" | null {
  if (booking.status !== "booked") return "not_booked";
  const chargingEnded = Date.parse(input.chargingEndedAt);
  const unplugged = Date.parse(input.unpluggedAt);
  const timesFit = chargingEnded >= Date.parse(booking.start) && unplugged >= chargingEnded && unplugged <= Date.parse(now);
  return timesFit ? null : "invalid_input";
}

export function completionAmounts(
  booking: { start: string },
  input: CompletionInput,
  prices: { pricePerKwhCents: number; idleFeePerMinuteCents: number },
): Completion {
  const chargingPriceCents = kwhTimesCents(input.chargedKwh, prices.pricePerKwhCents);
  const idleMinutes = billedIdleMinutes(booking.start, input.unpluggedAt);
  const idleFeeCents = idleMinutes * prices.idleFeePerMinuteCents;
  const totalCents = chargingPriceCents + idleFeeCents;
  const platformFeeCents = percentOf(totalCents, PLATFORM_FEE_PERCENT);
  return {
    ...input,
    idleMinutes,
    chargingPriceCents,
    idleFeeCents,
    platformFeeCents,
    payoutCents: totalCents - platformFeeCents,
    totalCents,
  };
}
