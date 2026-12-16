import { describe, expect, it } from "vitest";
import { COMPLETION_NOW, brokenJson, completionOfBooking4, expectError, startApp } from "./helpers.js";

describe("POST /api/bookings/:id/complete", () => {
  it("all amounts", async () => {
    const app = startApp();
    app.setNow(COMPLETION_NOW); // Mo 11:45
    const res = await app.post("/api/bookings/4/complete", completionOfBooking4); // ended 10:50, unplugged 11:32: 42 minutes
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: 4,
      wallboxId: 1,
      driverId: 4,
      start: "2027-01-11T08:00:00.000Z",
      end: "2027-01-11T10:00:00.000Z",
      estimatedKwh: 20,
      status: "completed",
      pricePreviewCents: 780,
      cancelledAt: null,
      cancellationFeeCents: null,
      completion: {
        chargedKwh: 5,
        chargingEndedAt: "2027-01-11T09:50:00.000Z",
        unpluggedAt: "2027-01-11T10:32:00.000Z",
        idleMinutes: 27,
        chargingPriceCents: 195,
        idleFeeCents: 135,
        platformFeeCents: 50,
        payoutCents: 280,
        totalCents: 330,
      },
    });
    expect(app.paymentLines()).toEqual([
      "[payment] charge booking 4: 330 ct, payout to host 1: 280 ct, platform fee 50 ct (simulated)",
    ]);
    const nothingCharged = await app.post("/api/bookings/5/complete", {
      chargedKwh: 0,
      chargingEndedAt: "2027-01-11T10:05:00.000Z", // 11:05
      unpluggedAt: "2027-01-11T10:40:00.000Z", // 11:40
    });
    expect(nothingCharged.status, "0 kWh is accepted").toBe(200);
    expect(nothingCharged.body.completion).toMatchObject({
      chargingPriceCents: 0,
      idleMinutes: 20,
      idleFeeCents: 100,
      platformFeeCents: 15,
      payoutCents: 85,
    });
  });

  it.each([
    { edge: "chargedKwh missing", path: "/api/bookings/4/complete", body: { ...completionOfBooking4, chargedKwh: undefined }, status: 400, code: "invalid_input" },
    { edge: "chargedKwh −1", path: "/api/bookings/4/complete", body: { ...completionOfBooking4, chargedKwh: -1 }, status: 400, code: "invalid_input" },
    { edge: "chargedKwh 200.001", path: "/api/bookings/4/complete", body: { ...completionOfBooking4, chargedKwh: 200.001 }, status: 400, code: "invalid_input" },
    { edge: "chargedKwh 1.0005", path: "/api/bookings/4/complete", body: { ...completionOfBooking4, chargedKwh: 1.0005 }, status: 400, code: "invalid_input" },
    {
      edge: "chargingEndedAt without an offset",
      path: "/api/bookings/4/complete",
      body: { ...completionOfBooking4, chargingEndedAt: "2027-01-11T09:50:00" },
      status: 400,
      code: "invalid_input",
    },
    { edge: "unknown booking 99 with a valid body", path: "/api/bookings/99/complete", body: completionOfBooking4, status: 404, code: "not_found" },
    { edge: "unknown booking 99 with a broken body, the body before the id", path: "/api/bookings/99/complete", body: brokenJson, status: 400, code: "invalid_input" },
    {
      edge: "cancelled booking 2 with times before its start, not_booked before the times",
      path: "/api/bookings/2/complete",
      body: {
        chargedKwh: 5,
        chargingEndedAt: "2026-12-30T08:00:00.000Z", // Mi 30.12. 09:00
        unpluggedAt: "2026-12-30T08:30:00.000Z", // Mi 30.12. 09:30
      },
      status: 409,
      code: "not_booked",
    },
    { edge: "completed booking 1", path: "/api/bookings/1/complete", body: completionOfBooking4, status: 409, code: "not_booked" },
    {
      edge: "booking 4 ended before its start",
      path: "/api/bookings/4/complete",
      body: { ...completionOfBooking4, chargingEndedAt: "2027-01-11T07:50:00.000Z" }, // Mo 08:50
      status: 400,
      code: "invalid_input",
    },
    {
      edge: "booking 4 unplugged before the end of charging",
      path: "/api/bookings/4/complete",
      body: { ...completionOfBooking4, unpluggedAt: "2027-01-11T09:40:00.000Z" }, // Mo 10:40
      status: 400,
      code: "invalid_input",
    },
    {
      edge: "booking 4 unplugged after now",
      path: "/api/bookings/4/complete",
      body: { ...completionOfBooking4, unpluggedAt: "2027-01-11T10:50:00.000Z" }, // Mo 11:50
      status: 400,
      code: "invalid_input",
    },
  ])("refused: $edge → $code", async ({ path, body, status, code }) => {
    const app = startApp();
    app.setNow(COMPLETION_NOW); // Mo 11:45
    expectError(await app.post(path, body), status, code);
    expect(app.paymentLines()).toEqual([]);
  });
});
