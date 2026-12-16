import { describe, expect, it } from "vitest";
import { T0, expectError, startApp } from "./helpers.js";
import type { TestApp } from "./helpers.js";

const booking4 = {
  id: 4,
  wallboxId: 1,
  driverId: 4,
  start: "2027-01-11T08:00:00.000Z", // Mo 09:00
  end: "2027-01-11T10:00:00.000Z", // Mo 11:00
  estimatedKwh: 20,
  status: "booked",
  pricePreviewCents: 780,
  cancelledAt: null,
  cancellationFeeCents: null,
  completion: null,
};

async function statusOfBooking(app: TestApp, driverId: number, id: number): Promise<unknown> {
  const list = await app.get(`/api/bookings?driverId=${driverId}`);
  return Array.isArray(list.body) ? list.body.find((booking) => booking.id === id)?.status : list.body;
}

describe("POST /api/bookings/:id/cancel", () => {
  it("free more than 2 hours ahead", async () => {
    const app = startApp();
    const res = await app.post("/api/bookings/4/cancel");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ...booking4, status: "cancelled", cancelledAt: T0, cancellationFeeCents: 0 });
    expect(app.paymentLines()).toEqual(["[payment] release booking 4: no fee (simulated)"]);
    expect(await statusOfBooking(app, 4, 4)).toBe("cancelled");
  });

  it("half the preview within 2 hours", async () => {
    const app = startApp();
    app.setNow("2027-01-11T07:00:00.000Z"); // Mo 08:00, one hour before booking 4
    const res = await app.post("/api/bookings/4/cancel");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      ...booking4,
      status: "cancelled",
      cancelledAt: "2027-01-11T07:00:00.000Z",
      cancellationFeeCents: 390,
    });
    expect(app.paymentLines()).toEqual(["[payment] charge cancellation fee for booking 4: 390 ct (simulated)"]);
  });

  it("refused", async () => {
    const app = startApp();
    app.setNow("2027-01-11T08:00:00.000Z"); // Mo 09:00, the start of booking 4
    expectError(await app.post("/api/bookings/4/cancel"), 409, "already_started");
    expect(await statusOfBooking(app, 4, 4), "booking 4 stays booked").toBe("booked");
    expectError(await app.post("/api/bookings/2/cancel"), 409, "not_booked");
    expectError(await app.post("/api/bookings/1/cancel"), 409, "not_booked");
    expect((await app.post("/api/bookings/7/cancel")).status).toBe(200);
    expectError(await app.post("/api/bookings/7/cancel"), 409, "not_booked");
    expectError(await app.post("/api/bookings/99/cancel"), 404, "not_found");
    expectError(await app.post("/api/bookings/abc/cancel"), 404, "not_found");
    expect(app.paymentLines()).toEqual(["[payment] release booking 7: no fee (simulated)"]);
  });
});
