function decimalPlaces(value: number): number {
  const [digits, exponent = "0"] = String(Math.abs(value)).split("e");
  const fraction = digits.split(".")[1] ?? "";
  return Math.max(0, fraction.length - Number(exponent));
}

function divideRoundingHalfUp(dividend: number, divisor: number): number {
  const remainder = dividend % divisor;
  const quotient = (dividend - remainder) / divisor;
  return remainder * 2 >= divisor ? quotient + 1 : quotient;
}

export function hasAtMostThreeDecimals(value: number): boolean {
  return Number.isFinite(value) && decimalPlaces(value) <= 3;
}

export function kwhTimesCents(kwh: number, centsPerKwh: number): number {
  const wattHours = Math.round(kwh * 1000);
  return divideRoundingHalfUp(wattHours * centsPerKwh, 1000);
}

export function percentOf(cents: number, percent: number): number {
  return divideRoundingHalfUp(cents * percent, 100);
}
