import { describe, expect, it } from "vitest";
import { billedIdleMinutes, completionAmounts } from "../../src/rules/completion.js";

const CHARGING_ENDED = "2027-01-11T09:50:00.000Z";

describe("Rule 5 — completion", () => {
  it.each([
    { edge: "unplugged at the end of charging", unpluggedAt: "2027-01-11T09:50:00.000Z", minutes: 0 },
    { edge: "5:00 after", unpluggedAt: "2027-01-11T09:55:00.000Z", minutes: 0 },
    { edge: "15:00.000 after, exactly the grace", unpluggedAt: "2027-01-11T10:05:00.000Z", minutes: 0 },
    { edge: "15:00.001 after", unpluggedAt: "2027-01-11T10:05:00.001Z", minutes: 1 },
    { edge: "16:00.000 after", unpluggedAt: "2027-01-11T10:06:00.000Z", minutes: 1 },
    { edge: "16:00.001 after", unpluggedAt: "2027-01-11T10:06:00.001Z", minutes: 2 },
  ])("billed idle minutes, unplugged $edge → $minutes", ({ unpluggedAt, minutes }) => {
    expect(billedIdleMinutes(CHARGING_ENDED, unpluggedAt)).toBe(minutes);
  });

  it.each([
    {
      edge: "sample booking 1: 14.2 kWh at 35 ct, unplugged 22 minutes after at 5 ct/min",
      input: { chargedKwh: 14.2, chargingEndedAt: "2026-12-28T18:40:00.000Z", unpluggedAt: "2026-12-28T19:02:00.000Z" },
      prices: { pricePerKwhCents: 35, idleFeePerMinuteCents: 5 },
      amounts: { chargingPriceCents: 497, idleMinutes: 7, idleFeeCents: 35, totalCents: 532, platformFeeCents: 80, payoutCents: 452 },
    },
    {
      edge: "5 kWh at 39 ct, 42 minutes at 5 ct/min: 330 in total, the platform fee 49.5 rounds up",
      input: { chargedKwh: 5, chargingEndedAt: CHARGING_ENDED, unpluggedAt: "2027-01-11T10:32:00.000Z" },
      prices: { pricePerKwhCents: 39, idleFeePerMinuteCents: 5 },
      amounts: { chargingPriceCents: 195, idleMinutes: 27, idleFeeCents: 135, totalCents: 330, platformFeeCents: 50, payoutCents: 280 },
    },
    {
      edge: "0 kWh, 20 minutes at 5 ct/min: the idle fee still applies",
      input: { chargedKwh: 0, chargingEndedAt: CHARGING_ENDED, unpluggedAt: "2027-01-11T10:10:00.000Z" },
      prices: { pricePerKwhCents: 39, idleFeePerMinuteCents: 5 },
      amounts: { chargingPriceCents: 0, idleMinutes: 5, idleFeeCents: 25, totalCents: 25, platformFeeCents: 4, payoutCents: 21 },
    },
    {
      edge: "8.7 kWh at 45 ct = 391.5 rounds up",
      input: { chargedKwh: 8.7, chargingEndedAt: CHARGING_ENDED, unpluggedAt: CHARGING_ENDED },
      prices: { pricePerKwhCents: 45, idleFeePerMinuteCents: 5 },
      amounts: { chargingPriceCents: 392 },
    },
  ])("amounts: $edge", ({ input, prices, amounts }) => {
    expect(completionAmounts({ start: input.chargingEndedAt }, input, prices)).toMatchObject({ ...input, ...amounts });
  });
});
