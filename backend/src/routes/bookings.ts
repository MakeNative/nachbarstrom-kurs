import { Hono } from "hono";
import type { Context } from "hono";
import { z } from "zod";
import type { Deps } from "../app.js";
import {
  availabilityOf,
  blocksOfWallbox,
  bookingById,
  bookingsOfDriver,
  bookingsOfWallbox,
  cancelBooking,
  completeBooking,
  insertBooking,
  personById,
  wallboxById,
} from "../db.js";
import { fail } from "../errors.js";
import { idParam, instant, pathId, readBody, readQuery } from "../input.js";
import { checkBookable } from "../rules/bookable.js";
import { cancellationFeeCents, checkCancellation } from "../rules/cancellation.js";
import { checkCompletion, completionAmounts, isValidChargedKwh } from "../rules/completion.js";
import { checkDuration } from "../rules/duration.js";
import { isValidEstimatedKwh, pricePreviewCents } from "../rules/price-preview.js";

const newBookingBody = z.object({
  wallboxId: z.int(),
  driverId: z.int(),
  start: instant,
  end: instant,
  estimatedKwh: z.number().refine(isValidEstimatedKwh),
});

const completionBody = z.object({
  chargedKwh: z.number().refine(isValidChargedKwh),
  chargingEndedAt: instant,
  unpluggedAt: instant,
});

const driverQuery = z.object({ driverId: idParam });

export function bookingRoutes({ db, clock, payment }: Deps): Hono {
  const routes = new Hono();

  function bookingInPath(c: Context) {
    const id = pathId(c);
    return id === undefined ? undefined : bookingById(db, id);
  }

  routes.post("/api/bookings", async (c) => {
    const body = await readBody(c, newBookingBody);
    if (!body) return fail(c, "invalid_input");
    const wallbox = wallboxById(db, body.wallboxId);
    const driver = personById(db, body.driverId);
    if (!wallbox || driver?.role !== "driver") return fail(c, "invalid_input");
    const range = { start: body.start, end: body.end };
    const durationError = checkDuration(range, clock.now());
    if (durationError) return fail(c, durationError);
    const conflict = checkBookable(
      range,
      availabilityOf(db, wallbox.id),
      bookingsOfWallbox(db, wallbox.id),
      blocksOfWallbox(db, wallbox.id),
    );
    if (conflict) return fail(c, conflict);
    const booking = insertBooking(db, {
      ...body,
      pricePreviewCents: pricePreviewCents(body.estimatedKwh, wallbox.pricePerKwhCents),
    });
    payment.authorize(booking);
    return c.json(booking, 201);
  });

  routes.get("/api/bookings", (c) => {
    const query = readQuery(c, driverQuery);
    const driver = query && personById(db, query.driverId);
    if (driver?.role !== "driver") return fail(c, "invalid_input");
    return c.json(bookingsOfDriver(db, driver.id));
  });

  routes.post("/api/bookings/:id/cancel", (c) => {
    const booking = bookingInPath(c);
    if (!booking) return fail(c, "not_found");
    const now = clock.now();
    const refusal = checkCancellation(booking, now);
    if (refusal) return fail(c, refusal);
    const cancelled = cancelBooking(db, booking, now, cancellationFeeCents(booking, now));
    payment.cancel(cancelled);
    return c.json(cancelled);
  });

  routes.post("/api/bookings/:id/complete", async (c) => {
    const input = await readBody(c, completionBody);
    if (!input) return fail(c, "invalid_input");
    const booking = bookingInPath(c);
    if (!booking) return fail(c, "not_found");
    const refusal = checkCompletion(booking, input, clock.now());
    if (refusal) return fail(c, refusal);
    const wallbox = wallboxById(db, booking.wallboxId)!;
    const completed = completeBooking(db, booking, completionAmounts(booking, input, wallbox));
    payment.complete(completed, wallbox.hostId);
    return c.json(completed);
  });

  return routes;
}
