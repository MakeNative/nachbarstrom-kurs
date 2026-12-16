import { hasAtMostThreeDecimals, kwhTimesCents } from "./money.js";

export const MAX_KWH = 200;

export function isValidEstimatedKwh(kwh: number): boolean {
  return kwh > 0 && kwh <= MAX_KWH && hasAtMostThreeDecimals(kwh);
}

export function pricePreviewCents(estimatedKwh: number, pricePerKwhCents: number): number {
  return kwhTimesCents(estimatedKwh, pricePerKwhCents);
}
