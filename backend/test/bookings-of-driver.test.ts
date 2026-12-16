import { describe, expect, it } from "vitest";
import { expectError, idsOf, startApp } from "./helpers.js";

const booking1 = {
  id: 1,
  wallboxId: 3,
  driverId: 4,
  start: "2026-12-28T17:00:00.000Z", // Mo 28.12. 18:00
  end: "2026-12-28T19:00:00.000Z", // Mo 28.12. 20:00
  estimatedKwh: 15,
  status: "completed",
  pricePreviewCents: 525,
  cancelledAt: null,
  cancellationFeeCents: null,
  completion: {
    chargedKwh: 14.2,
    chargingEndedAt: "2026-12-28T18:40:00.000Z", // 19:40
    unpluggedAt: "2026-12-28T19:02:00.000Z", // 20:02
    idleMinutes: 7,
    chargingPriceCents: 497,
    idleFeeCents: 35,
    platformFeeCents: 80,
    payoutCents: 452,
    totalCents: 532,
  },
  wallboxTitle: "Garage am Mühlbach",
};

const booked = { status: "booked", cancelledAt: null, cancellationFeeCents: null, completion: null };

const booking4 = {
  ...booked,
  id: 4,
  wallboxId: 1,
  driverId: 4,
  start: "2027-01-11T08:00:00.000Z", // Mo 11.01. 09:00
  end: "2027-01-11T10:00:00.000Z", // Mo 11.01. 11:00
  estimatedKwh: 20,
  pricePreviewCents: 780,
  wallboxTitle: "Wallbox am Marktplatz",
};

const booking7 = {
  ...booked,
  id: 7,
  wallboxId: 6,
  driverId: 4,
  start: "2027-01-16T09:00:00.000Z", // Sa 16.01. 10:00
  end: "2027-01-16T12:00:00.000Z", // Sa 16.01. 13:00
  estimatedKwh: 40,
  pricePreviewCents: 1520,
  wallboxTitle: "Scheune Oberlindenau",
};

const booking2 = {
  id: 2,
  wallboxId: 4,
  driverId: 5,
  start: "2026-12-30T09:00:00.000Z", // Mi 30.12. 10:00
  end: "2026-12-30T11:00:00.000Z", // Mi 30.12. 12:00
  estimatedKwh: 25,
  status: "cancelled",
  pricePreviewCents: 1050,
  cancelledAt: "2026-12-27T09:00:00.000Z", // So 27.12. 10:00
  cancellationFeeCents: 0,
  completion: null,
  wallboxTitle: "Hofeinfahrt Gärtnerei",
};

const booking5 = {
  ...booked,
  id: 5,
  wallboxId: 1,
  driverId: 5,
  start: "2027-01-11T10:00:00.000Z", // Mo 11.01. 11:00
  end: "2027-01-11T11:30:00.000Z", // Mo 11.01. 12:30
  estimatedKwh: 12.5,
  pricePreviewCents: expect.any(Number),
  wallboxTitle: "Wallbox am Marktplatz",
};

const booking3 = {
  id: 3,
  wallboxId: 5,
  driverId: 6,
  start: "2026-12-31T08:00:00.000Z", // Do 31.12. 09:00
  end: "2026-12-31T11:00:00.000Z", // Do 31.12. 12:00
  estimatedKwh: 18,
  status: "cancelled",
  pricePreviewCents: 576,
  cancelledAt: "2026-12-31T07:00:00.000Z", // Do 31.12. 08:00
  cancellationFeeCents: 288,
  completion: null,
  wallboxTitle: "Einfahrt Birkenweg",
};

const booking6 = {
  ...booked,
  id: 6,
  wallboxId: 2,
  driverId: 6,
  start: "2027-01-12T16:00:00.000Z", // Di 12.01. 17:00
  end: "2027-01-12T18:00:00.000Z", // Di 12.01. 19:00
  estimatedKwh: 30,
  pricePreviewCents: 1350,
  wallboxTitle: "Carport Lindenstraße",
};

describe("GET /api/bookings?driverId=", () => {
  it("a driver's bookings", async () => {
    const app = startApp();
    const lena = await app.get("/api/bookings?driverId=4");
    expect(lena.status).toBe(200);
    expect(lena.body).toEqual([booking1, booking4, booking7]);
    expect((await app.get("/api/bookings?driverId=5")).body).toEqual([booking2, booking5]);
    expect((await app.get("/api/bookings?driverId=6")).body).toEqual([booking3, booking6]);
    const sameStart = await app.post("/api/bookings", {
      wallboxId: 4,
      driverId: 4,
      start: "2027-01-11T08:00:00.000Z", // Mo 09:00, the start of booking 4
      end: "2027-01-11T10:00:00.000Z", // Mo 11:00
      estimatedKwh: 10,
    });
    expect(sameStart.status).toBe(201);
    expect(idsOf((await app.get("/api/bookings?driverId=4")).body), "sorted by start, then id").toEqual([1, 4, 8, 7]);
  });

  it.each([
    { edge: "no driverId", path: "/api/bookings" },
    { edge: "unknown driverId 99", path: "/api/bookings?driverId=99" },
    { edge: "driverId 1, a host", path: "/api/bookings?driverId=1" },
    { edge: "driverId abc", path: "/api/bookings?driverId=abc" },
  ])("bad driverId: $edge", async ({ path }) => {
    expectError(await startApp().get(path), 400, "invalid_input");
  });
});
