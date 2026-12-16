import { hasAtMostThreeDecimals } from "./money.js";

export const MAX_KWH = 200;

export function isValidEstimatedKwh(kwh: number): boolean {
  return kwh > 0 && kwh <= MAX_KWH && hasAtMostThreeDecimals(kwh);
}

export function pricePreviewCents(estimatedKwh: number, pricePerKwhCents: number): number {
  const wattHours = Math.round(estimatedKwh * 1000);
  return Math.floor((wattHours * pricePerKwhCents) / 1000);
}
