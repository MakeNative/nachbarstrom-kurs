import { describe, expect, it } from "vitest";
import {
  EARLY_COMPLETION_NOW,
  T0,
  block1,
  blocksOfWallbox,
  brokenJson,
  earlyCompletionOfBooking4,
  expectError,
  outcome,
  startApp,
} from "./helpers.js";

const tuesdayMorning = {
  start: "2027-01-12T07:00:00.000Z", // Di 08:00
  end: "2027-01-12T08:00:00.000Z", // Di 09:00
};

describe("POST /api/wallboxes/:id/blocks", () => {
  it("creates blocks", async () => {
    const app = startApp();
    const afterBooking6 = await app.post("/api/wallboxes/2/blocks", {
      start: "2027-01-12T18:00:00.000Z", // Di 19:00, right after booking 6
      end: "2027-01-12T19:00:00.000Z", // Di 20:00
    });
    expect(afterBooking6.status).toBe(201);
    expect(afterBooking6.body).toEqual({
      id: 4,
      wallboxId: 2,
      start: "2027-01-12T18:00:00.000Z",
      end: "2027-01-12T19:00:00.000Z",
    });
    expect(await blocksOfWallbox(app, 1, 2)).toEqual([afterBooking6.body]);
    const acrossDays = await app.post("/api/wallboxes/1/blocks", {
      start: "2027-01-11T14:00:00.000Z", // Mo 15:00, inside block 1
      end: "2027-01-13T05:00:00.000Z", // Mi 06:00, outside the windows
    });
    expect(acrossDays.status, "a block may span days, lie outside the windows and over another block").toBe(201);
  });

  it("a booking and a block at once", async () => {
    const app = startApp();
    const [booking, block] = await Promise.all([
      app.post("/api/bookings", { wallboxId: 1, driverId: 4, ...tuesdayMorning, estimatedKwh: 10 }),
      app.post("/api/wallboxes/1/blocks", {
        start: "2027-01-12T07:00:00.000Z", // Di 08:00
        end: "2027-01-12T09:00:00.000Z", // Di 10:00
      }),
    ]);
    expect([
      { booking: "201", block: "409 overlap" },
      { booking: "409 blocked", block: "201" },
    ]).toContainEqual({ booking: outcome(booking), block: outcome(block) });
  });

  it.each([
    { edge: "broken JSON", path: "/api/wallboxes/1/blocks", body: brokenJson, status: 400, code: "invalid_input" },
    { edge: "start missing", path: "/api/wallboxes/1/blocks", body: { end: tuesdayMorning.end }, status: 400, code: "invalid_input" },
    {
      edge: "end without an offset",
      path: "/api/wallboxes/1/blocks",
      body: { start: tuesdayMorning.start, end: "2027-01-12T09:00:00" },
      status: 400,
      code: "invalid_input",
    },
    { edge: "unknown wallbox 99 with a valid body", path: "/api/wallboxes/99/blocks", body: tuesdayMorning, status: 404, code: "not_found" },
    { edge: "unknown wallbox 99 with a broken body", path: "/api/wallboxes/99/blocks", body: brokenJson, status: 400, code: "invalid_input" },
  ])("invalid input and unknown wallbox: $edge", async ({ path, body, status, code }) => {
    expectError(await startApp().post(path, body), status, code);
  });

  it.each([
    { edge: "end equal to start", body: { start: tuesdayMorning.start, end: tuesdayMorning.start }, status: 400, code: "end_before_start" },
    {
      edge: "start 07:10Z",
      body: { start: "2027-01-12T07:10:00.000Z", end: tuesdayMorning.end }, // Di 08:10
      status: 400,
      code: "not_quarter_hour",
    },
    {
      edge: "start at T0",
      body: { start: T0, end: "2027-01-04T10:00:00.000Z" }, // Mo 04.01. 10:00–11:00
      status: 400,
      code: "start_in_past",
    },
    {
      edge: "over booking 4",
      body: { start: "2027-01-11T09:00:00.000Z", end: "2027-01-11T09:30:00.000Z" }, // Mo 10:00–10:30
      status: 409,
      code: "overlap",
    },
  ])("block rule: $edge → $code", async ({ body, status, code }) => {
    const app = startApp();
    expectError(await app.post("/api/wallboxes/1/blocks", body), status, code);
    expect(await blocksOfWallbox(app, 1, 1), "nothing stored").toEqual([block1]);
  });

  it("only active bookings stop a block", async () => {
    const app = startApp();
    expect((await app.post("/api/bookings/6/cancel")).status).toBe(200);
    const overCancelled = await app.post("/api/wallboxes/2/blocks", {
      start: "2027-01-12T16:00:00.000Z", // Di 17:00
      end: "2027-01-12T18:00:00.000Z", // Di 19:00
    });
    expect(overCancelled.status, "a cancelled booking does not stop a block").toBe(201);
    app.setNow(EARLY_COMPLETION_NOW); // Mo 09:30
    expect((await app.post("/api/bookings/4/complete", earlyCompletionOfBooking4)).status).toBe(200);
    const overCompleted = await app.post("/api/wallboxes/1/blocks", {
      start: "2027-01-11T09:00:00.000Z", // Mo 10:00
      end: "2027-01-11T09:30:00.000Z", // Mo 10:30
    });
    expectError(overCompleted, 409, "overlap");
  });
});
