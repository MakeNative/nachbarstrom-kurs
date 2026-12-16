import { describe, expect, it } from "vitest";
import { EARLY_COMPLETION_NOW, earlyCompletionOfBooking4, expectError, startApp } from "./helpers.js";

// Testprobe zu Ticket NS-4. Sie ist rot, solange POST /api/bookings Überschneidungen nicht ablehnt.
// Wallbox 4 (Hofeinfahrt Gärtnerei) ist Mo–Sa 06:00–20:00 verfügbar.
// Am Di 12.01.2027 hat sie keine Buchung und keine Sperrzeit.

function tuesday(from: string, to: string, driverId = 4) {
  return {
    wallboxId: 4,
    driverId,
    start: `2027-01-12T${from}:00+01:00`,
    end: `2027-01-12T${to}:00+01:00`,
    estimatedKwh: 10,
  };
}

describe("Testprobe NS-4: Ladefenster dürfen sich nicht überschneiden", () => {
  it("ein Fenster über einer gebuchten Buchung derselben Wallbox wird mit 409 overlap abgelehnt", async () => {
    const app = startApp();
    expect((await app.post("/api/bookings", tuesday("10:00", "12:00"))).status).toBe(201);
    for (const [from, to] of [
      ["11:00", "13:00"],
      ["09:00", "10:30"],
      ["10:30", "11:30"],
      ["09:00", "13:00"],
      ["10:00", "12:00"],
    ]) {
      expectError(await app.post("/api/bookings", tuesday(from, to, 5)), 409, "overlap");
    }
  });

  it("bis 18:00 und ab 18:00 blockieren sich nicht", async () => {
    const app = startApp();
    expect((await app.post("/api/bookings", tuesday("16:00", "18:00"))).status).toBe(201);
    expect((await app.post("/api/bookings", tuesday("18:00", "20:00", 5))).status, "Start genau am Ende").toBe(201);
    expect((await app.post("/api/bookings", tuesday("14:00", "16:00", 6))).status, "Ende genau am Start").toBe(201);
  });

  it("stornierte Buchungen zählen nicht, abgeschlossene schon", async () => {
    const app = startApp();
    const first = await app.post("/api/bookings", tuesday("10:00", "12:00"));
    expect((await app.post(`/api/bookings/${first.body.id}/cancel`)).status).toBe(200);
    expect((await app.post("/api/bookings", tuesday("10:00", "12:00", 5))).status, "über einer stornierten Buchung").toBe(201);
    app.setNow(EARLY_COMPLETION_NOW); // Mo 11.01. 09:30
    expect((await app.post("/api/bookings/4/complete", earlyCompletionOfBooking4)).status).toBe(200);
    const overCompleted = await app.post("/api/bookings", {
      wallboxId: 1,
      driverId: 5,
      start: "2027-01-11T10:15:00+01:00", // über der abgeschlossenen Buchung 4 (Mo 09:00–11:00)
      end: "2027-01-11T10:45:00+01:00",
      estimatedKwh: 5,
    });
    expectError(overCompleted, 409, "overlap");
  });

  it("andere Wallboxen zählen nicht, und die Sperrzeit geht vor", async () => {
    const app = startApp();
    expect((await app.post("/api/bookings", tuesday("10:00", "12:00"))).status).toBe(201);
    expect((await app.post("/api/bookings", { ...tuesday("10:00", "12:00", 5), wallboxId: 1 })).status, "Wallbox 1").toBe(201);
    const overBlockAndBookings = await app.post("/api/bookings", {
      wallboxId: 1,
      driverId: 6,
      start: "2027-01-11T10:00:00+01:00", // Mo 10:00–15:00 liegt über den Buchungen 4 und 5 und der Sperrzeit 14:00–16:00
      end: "2027-01-11T15:00:00+01:00",
      estimatedKwh: 5,
    });
    expectError(overBlockAndBookings, 409, "blocked");
  });
});
