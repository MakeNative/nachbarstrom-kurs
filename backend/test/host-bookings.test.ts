import { describe, expect, it } from "vitest";
import { expectError, idsOf, startApp } from "./helpers.js";

const driverNames: Record<number, string> = { 4: "Lena Hoffmann", 5: "Tobias Klein", 6: "Sophie Wagner" };

describe("GET /api/hosts/:id/bookings", () => {
  it("bookings at a host's wallboxes", async () => {
    const app = startApp();
    const driverEntries = new Map<number, unknown>();
    for (const driverId of [4, 5, 6]) {
      const res = await app.get(`/api/bookings?driverId=${driverId}`);
      expect(res.status).toBe(200);
      for (const booking of res.body) driverEntries.set(booking.id, { ...booking, driverName: driverNames[driverId] });
    }
    for (const [hostId, bookingIds] of [
      [1, [4, 5, 6]],
      [2, [1, 2]],
      [3, [3, 7]],
    ] as const) {
      const res = await app.get(`/api/hosts/${hostId}/bookings`);
      expect(res.status, `host ${hostId}`).toBe(200);
      expect(res.body, `host ${hostId}: the driver's entries plus driverName`).toEqual(
        bookingIds.map((id) => driverEntries.get(id)),
      );
    }
    const sameStart = await app.post("/api/bookings", {
      wallboxId: 1,
      driverId: 4,
      start: "2027-01-12T16:00:00.000Z", // Di 17:00, the start of booking 6
      end: "2027-01-12T16:30:00.000Z", // Di 17:30
      estimatedKwh: 5,
    });
    expect(sameStart.status).toBe(201);
    expect(idsOf((await app.get("/api/hosts/1/bookings")).body), "sorted by start, then id").toEqual([4, 5, 6, 8]);
  });

  it.each([
    { edge: "unknown id 99", path: "/api/hosts/99/bookings" },
    { edge: "driver 4", path: "/api/hosts/4/bookings" },
    { edge: "malformed id abc", path: "/api/hosts/abc/bookings" },
  ])("unknown ids and drivers: $edge", async ({ path }) => {
    expectError(await startApp().get(path), 404, "not_found");
  });
});
