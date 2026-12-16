import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  COMPLETION_NOW,
  NOT_SET_LINE,
  completionOfBooking4,
  freeWindowBooking,
  startApp,
} from "./helpers.js";

const DOTENV_KEY = "pk_dotenv_7Qm2Lx9R";

const tempFolders: string[] = [];

afterEach(() => {
  for (const folder of tempFolders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

function envFileIn(content?: string): string {
  const folder = mkdtempSync(join(tmpdir(), "nachbarstrom-env-"));
  tempFolders.push(folder);
  const file = join(folder, ".env");
  if (content !== undefined) writeFileSync(file, content);
  return file;
}

function startOf(bookings: unknown, id: number): unknown {
  return Array.isArray(bookings) ? bookings.find((booking) => booking.id === id)?.start : bookings;
}

describe("Startup", () => {
  it("first start, sample data relative to the local seed date", async () => {
    const lateSunday = startApp({ now: "2027-01-10T23:30:00.000Z" }); // Mo 11.01. 00:30 in Berlin, still Sunday in UTC and the test zone
    const lenasBookings = await lateSunday.get("/api/bookings?driverId=4");
    expect(lenasBookings.status).toBe(200);
    expect(startOf(lenasBookings.body, 4), "D0 is the Monday strictly after the local date").toBe(
      "2027-01-18T08:00:00.000Z", // Mo 18.01. 09:00
    );
    const wednesday = startApp({ now: "2027-03-24T12:00:00.000Z" }); // Mi 24.03. 13:00
    const springBookings = await wednesday.get("/api/bookings?driverId=4");
    expect(springBookings.status).toBe(200);
    expect(startOf(springBookings.body, 4), "D0 in summer time").toBe("2027-03-29T07:00:00.000Z"); // Mo 29.03. 09:00
    expect(startOf(springBookings.body, 1), "D0−14 still in winter time").toBe("2027-03-15T17:00:00.000Z"); // Mo 15.03. 18:00
    expect(wednesday.paymentLines(), "seeding writes no payment line").toEqual([]);
  });

  it("later start keeps the data", async () => {
    const first = startApp();
    const booked = await first.post("/api/bookings", {
      wallboxId: 1,
      driverId: 4,
      start: "2027-01-12T07:00:00.000Z", // Di 08:00
      end: "2027-01-12T08:00:00.000Z", // Di 09:00
      estimatedKwh: 10,
    });
    expect(booked.status).toBe(201);
    expect((await first.del("/api/blocks/1")).status).toBe(204);
    const again = startApp({ db: first.db });
    const people = await again.get("/api/people");
    expect(people.status).toBe(200);
    expect(people.body).toHaveLength(6);
    const lenasBookings = await again.get("/api/bookings?driverId=4");
    expect(lenasBookings.body).toHaveLength(4);
    expect(lenasBookings.body).toContainEqual(expect.objectContaining({ id: booked.body.id }));
    const annasWallboxes = await again.get("/api/hosts/1/wallboxes");
    expect(annasWallboxes.body[0], "block 1 is not seeded again").toEqual(expect.objectContaining({ id: 1, blocks: [] }));
  });

  it("no payment key", async () => {
    const app = startApp({ env: {}, envFile: envFileIn() });
    expect(app.paymentLines()).toEqual([NOT_SET_LINE]);
    const res = await app.post("/api/bookings", freeWindowBooking);
    expect(res.status, "the app runs normally without a key").toBe(201);
    expect(app.paymentLines()).toEqual([NOT_SET_LINE, "[payment] authorize booking 8: 780 ct (simulated)"]);
  });

  it("key from .env, never logged", async () => {
    const app = startApp({ env: {}, envFile: envFileIn(`PAYMENT_API_KEY=${DOTENV_KEY}\n`) });
    expect(app.logLines(), "the key from .env counts").not.toContain(NOT_SET_LINE);
    expect((await app.post("/api/bookings", freeWindowBooking)).status).toBe(201);
    expect((await app.post("/api/bookings/5/cancel")).status).toBe(200);
    app.setNow(COMPLETION_NOW);
    expect((await app.post("/api/bookings/4/complete", completionOfBooking4)).status).toBe(200);
    const keyParts = [DOTENV_KEY, DOTENV_KEY.slice(0, 8), DOTENV_KEY.slice(-4)];
    expect(
      app.logLines().filter((line) => keyParts.some((part) => line.includes(part))),
      "no log line holds the key or a part of it",
    ).toEqual([]);
  });
});
