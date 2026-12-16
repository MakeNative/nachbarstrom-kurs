import { describe, expect, it } from "vitest";
import { isValidEstimatedKwh, pricePreviewCents } from "../../src/rules/price-preview.js";

describe("Rule 4 — price preview", () => {
  it.each([
    { edge: "20 × 39", kwh: 20, cents: 39, expected: 780 },
    { edge: "0.001 × 39 = 0.039", kwh: 0.001, cents: 39, expected: 0 },
  ])("preview: $edge → $expected ct", ({ kwh, cents, expected }) => {
    expect(pricePreviewCents(kwh, cents)).toBe(expected);
  });

  it.each([
    { edge: "0.001", kwh: 0.001, valid: true },
    { edge: "1.005, though 1.005 × 1000 is no integer in floats", kwh: 1.005, valid: true },
    { edge: "12.345", kwh: 12.345, valid: true },
    { edge: "200", kwh: 200, valid: true },
    { edge: "0", kwh: 0, valid: false },
    { edge: "−3", kwh: -3, valid: false },
    { edge: "200.001", kwh: 200.001, valid: false },
    { edge: "12.3456, four decimals", kwh: 12.3456, valid: false },
  ])("the kWh check shared by the form and the API: $edge → $valid", ({ kwh, valid }) => {
    expect(isValidEstimatedKwh(kwh)).toBe(valid);
  });
});
