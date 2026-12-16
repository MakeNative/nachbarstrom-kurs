import { describe, expect, it } from "vitest";
import { cancellationFeeCents, checkCancellation } from "../../src/rules/cancellation.js";

const booking = { status: "booked" as const, start: "2027-01-11T08:00:00.000Z", pricePreviewCents: 780 };

function outcome(cancelled: typeof booking, now: string) {
  return checkCancellation(cancelled, now) ?? cancellationFeeCents(cancelled, now);
}

describe("Rule 6 — cancellation, start 2027-01-11T08:00Z and preview 780 unless stated", () => {
  it.each([
    { edge: "exactly 2 hours before the start", now: "2027-01-11T06:00:00.000Z", expected: 0 },
    { edge: "2 hours minus 1 ms before the start", now: "2027-01-11T06:00:00.001Z", expected: 390 },
    { edge: "1 ms before the start", now: "2027-01-11T07:59:59.999Z", expected: 390 },
    { edge: "at the start", now: "2027-01-11T08:00:00.000Z", expected: "already_started" },
    { edge: "an hour after the start", now: "2027-01-11T09:00:00.000Z", expected: "already_started" },
  ])("$edge → $expected", ({ now, expected }) => {
    expect(outcome(booking, now)).toBe(expected);
  });

  it.each([
    { edge: "preview 576", preview: 576, fee: 288 },
    { edge: "preview 487: 243.5 rounds up", preview: 487, fee: 244 },
    { edge: "preview 1: 0.5 rounds up", preview: 1, fee: 1 },
    { edge: "preview 0", preview: 0, fee: 0 },
  ])("within the 2 hours, $edge → fee $fee", ({ preview, fee }) => {
    expect(outcome({ ...booking, pricePreviewCents: preview }, "2027-01-11T07:00:00.000Z")).toBe(fee);
  });
});
