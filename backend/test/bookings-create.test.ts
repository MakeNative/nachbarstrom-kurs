import { describe, expect, it } from "vitest";
import {
  EARLY_COMPLETION_NOW,
  T0,
  brokenJson,
  earlyCompletionOfBooking4,
  expectError,
  freeWindowBooking,
  idsOf,
  outcome,
  startApp,
} from "./helpers.js";

const tuesdayMorning = {
  wallboxId: 1,
  driverId: 4,
  start: "2027-01-12T07:00:00.000Z", // Di 08:00
  end: "2027-01-12T08:00:00.000Z", // Di 09:00
  estimatedKwh: 10,
};

function without(body: Record<string, unknown>, field: string) {
  const { [field]: _left, ...rest } = body;
  return rest;
}

describe("POST /api/bookings", () => {
  it("books a free window", async () => {
    const app = startApp();
    const res = await app.post("/api/bookings", freeWindowBooking); // Mo 16:00–18:00, touching block 1 and ending at the window's end
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: 8,
      wallboxId: 1,
      driverId: 4,
      start: "2027-01-11T15:00:00.000Z",
      end: "2027-01-11T17:00:00.000Z",
      estimatedKwh: 20,
      status: "booked",
      pricePreviewCents: 780,
      cancelledAt: null,
      cancellationFeeCents: null,
      completion: null,
    });
    expect(app.paymentLines()).toEqual(["[payment] authorize booking 8: 780 ct (simulated)"]);
    expect(idsOf((await app.get("/api/bookings?driverId=4")).body)).toContain(8);
    const floatTrap = await app.post("/api/bookings", { ...tuesdayMorning, estimatedKwh: 1.005 });
    expect(floatTrap.status, "1.005 has three decimals, although 1.005 × 1000 is no integer in floats").toBe(201);
    expect(floatTrap.body.pricePreviewCents).toBe(39);
  });

  it("two conflicting bookings at once", async () => {
    const app = startApp();
    const [lena, tobias] = await Promise.all([
      app.post("/api/bookings", tuesdayMorning),
      app.post("/api/bookings", { ...tuesdayMorning, driverId: 5 }),
    ]);
    expect([outcome(lena), outcome(tobias)].sort()).toEqual(["201", "409 overlap"]);
    expectError(lena.status === 201 ? tobias : lena, 409, "overlap");
    const tuesday = await app.get("/api/wallboxes/1?date=2027-01-12");
    expect(tuesday.body.day.busy, "one booking at that time").toEqual([
      { start: "2027-01-12T07:00:00.000Z", end: "2027-01-12T08:00:00.000Z", kind: "booking" }, // Di 08:00–09:00
    ]);
    expect(app.paymentLines().filter((line) => line.includes("authorize"))).toHaveLength(1);
  });

  it.each([
    { edge: "broken JSON", body: brokenJson },
    { edge: "estimatedKwh missing", body: without(tuesdayMorning, "estimatedKwh") },
    { edge: "wallboxId as a string", body: { ...tuesdayMorning, wallboxId: "1" } },
    { edge: "estimatedKwh 0", body: { ...tuesdayMorning, estimatedKwh: 0 } },
    { edge: "estimatedKwh 200.001", body: { ...tuesdayMorning, estimatedKwh: 200.001 } },
    { edge: "estimatedKwh 1.0005, four decimals", body: { ...tuesdayMorning, estimatedKwh: 1.0005 } },
    { edge: "start without an offset", body: { ...tuesdayMorning, start: "2027-01-12T08:00:00" } },
    { edge: "start „morgen“", body: { ...tuesdayMorning, start: "morgen" } },
    { edge: "unknown wallboxId 99", body: { ...tuesdayMorning, wallboxId: 99 } },
    { edge: "unknown driverId 99", body: { ...tuesdayMorning, driverId: 99 } },
    { edge: "driverId 1, a host", body: { ...tuesdayMorning, driverId: 1 } },
    {
      edge: "driverId 99 with a past start, invalid_input before the time rules",
      body: {
        ...tuesdayMorning,
        driverId: 99,
        start: "2027-01-03T08:00:00.000Z", // So 03.01. 09:00
        end: "2027-01-03T09:00:00.000Z", // So 03.01. 10:00
      },
    },
  ])("invalid input: $edge", async ({ body }) => {
    const app = startApp();
    expectError(await app.post("/api/bookings", body), 400, "invalid_input");
    expect(app.paymentLines()).toEqual([]);
  });

  it.each([
    { edge: "end equal to start", body: { ...tuesdayMorning, end: tuesdayMorning.start }, code: "end_before_start" },
    {
      edge: "start 07:10Z",
      body: { ...tuesdayMorning, start: "2027-01-12T07:10:00.000Z" }, // Di 08:10
      code: "not_quarter_hour",
    },
    {
      edge: "07:00Z–07:15Z, 15 minutes",
      body: { ...tuesdayMorning, end: "2027-01-12T07:15:00.000Z" }, // Di 08:00–08:15
      code: "invalid_duration",
    },
    {
      edge: "start at T0",
      body: { ...tuesdayMorning, start: T0, end: "2027-01-04T10:00:00.000Z" }, // Mo 04.01. 10:00–11:00
      code: "start_in_past",
    },
    {
      edge: "Sunday without a window and only 15 minutes, the duration before the availability",
      body: {
        ...tuesdayMorning,
        start: "2027-01-17T09:00:00.000Z", // So 10:00
        end: "2027-01-17T09:15:00.000Z", // So 10:15
      },
      code: "invalid_duration",
    },
  ])("duration rule: $edge → $code", async ({ body, code }) => {
    const app = startApp();
    expectError(await app.post("/api/bookings", body), 400, code);
    expect(app.paymentLines()).toEqual([]);
  });

  it.each([
    {
      edge: "wallbox 2 between its windows",
      body: { ...tuesdayMorning, wallboxId: 2, start: "2027-01-11T07:30:00.000Z", end: "2027-01-11T09:00:00.000Z" }, // Mo 08:30–10:00
      code: "outside_availability",
    },
    {
      edge: "wallbox 1 over block 1",
      body: { ...tuesdayMorning, start: "2027-01-11T12:00:00.000Z", end: "2027-01-11T14:00:00.000Z" }, // Mo 13:00–15:00
      code: "blocked",
    },
    {
      edge: "wallbox 1 over bookings 4 and 5",
      body: { ...tuesdayMorning, start: "2027-01-11T09:00:00.000Z", end: "2027-01-11T10:30:00.000Z" }, // Mo 10:00–11:30
      code: "overlap",
    },
    {
      edge: "wallbox 4 before its window and over block 2",
      body: { ...tuesdayMorning, wallboxId: 4, start: "2027-01-13T04:00:00.000Z", end: "2027-01-13T06:00:00.000Z" }, // Mi 05:00–07:00
      code: "outside_availability",
    },
    {
      edge: "wallbox 1 over bookings 4 and 5 and block 1",
      body: { ...tuesdayMorning, start: "2027-01-11T09:00:00.000Z", end: "2027-01-11T14:00:00.000Z" }, // Mo 10:00–15:00
      code: "blocked",
    },
  ])("conflicts: $edge → $code", async ({ body, code }) => {
    const app = startApp();
    expectError(await app.post("/api/bookings", body), 409, code);
    expect(idsOf((await app.get("/api/bookings?driverId=4")).body), "nothing stored").toEqual([1, 4, 7]);
    expect(app.paymentLines()).toEqual([]);
  });

  it("only active bookings of the same wallbox conflict", async () => {
    const app = startApp();
    expect((await app.post("/api/bookings/6/cancel")).status).toBe(200);
    const rebooked = await app.post("/api/bookings", {
      wallboxId: 2,
      driverId: 5,
      start: "2027-01-12T16:00:00.000Z", // Di 17:00
      end: "2027-01-12T18:00:00.000Z", // Di 19:00
      estimatedKwh: 30,
    });
    expect(rebooked.status, "a cancelled booking does not count").toBe(201);
    app.setNow(EARLY_COMPLETION_NOW); // Mo 09:30
    const elsewhere = await app.post("/api/bookings", {
      wallboxId: 4,
      driverId: 4,
      start: "2027-01-11T08:45:00.000Z", // Mo 09:45
      end: "2027-01-11T10:00:00.000Z", // Mo 11:00
      estimatedKwh: 10,
    });
    expect(elsewhere.status, "driver 4 may overlap their own booking 4 at another wallbox").toBe(201);
    expect((await app.post("/api/bookings/4/complete", earlyCompletionOfBooking4)).status).toBe(200);
    const overCompleted = await app.post("/api/bookings", {
      wallboxId: 1,
      driverId: 5,
      start: "2027-01-11T09:15:00.000Z", // Mo 10:15
      end: "2027-01-11T09:45:00.000Z", // Mo 10:45
      estimatedKwh: 5,
    });
    expectError(overCompleted, 409, "overlap");
  });
});
