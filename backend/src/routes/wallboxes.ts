import { Hono } from "hono";
import { z } from "zod";
import type { Deps } from "../app.js";
import { availabilityOf, blocksOfWallbox, bookingsOfWallbox, wallboxById, wallboxes } from "../db.js";
import { dayView } from "../day-view.js";
import { fail } from "../errors.js";
import { decimalParam, localDate, pathId, readQuery } from "../input.js";
import { withinRadius } from "../rules/distance.js";
import { localDate as localDateOf } from "../rules/local-time.js";

const DEFAULT_RADIUS_KM = 10;

const nearbyQuery = z.object({
  lat: decimalParam.pipe(z.number().min(-90).max(90)),
  lng: decimalParam.pipe(z.number().min(-180).max(180)),
  radiusKm: decimalParam.pipe(z.number().positive()).default(DEFAULT_RADIUS_KM),
});

const dayQuery = z.object({ date: localDate.optional() });

export function wallboxRoutes({ db, clock }: Deps): Hono {
  const routes = new Hono();

  routes.get("/api/wallboxes", (c) => {
    const query = readQuery(c, nearbyQuery);
    if (!query) return fail(c, "invalid_input");
    const nearby = withinRadius({ lat: query.lat, lng: query.lng }, wallboxes(db), query.radiusKm);
    return c.json(
      nearby.map((wallbox) => ({
        id: wallbox.id,
        title: wallbox.title,
        address: wallbox.address,
        powerKw: wallbox.powerKw,
        plug: wallbox.plug,
        pricePerKwhCents: wallbox.pricePerKwhCents,
        idleFeePerMinuteCents: wallbox.idleFeePerMinuteCents,
        distanceKm: wallbox.distanceKm,
        hostName: wallbox.hostName,
        description: wallbox.description,
        availability: availabilityOf(db, wallbox.id),
      })),
    );
  });

  routes.get("/api/wallboxes/:id", (c) => {
    const query = readQuery(c, dayQuery);
    if (!query) return fail(c, "invalid_input");
    const id = pathId(c);
    const wallbox = id === undefined ? undefined : wallboxById(db, id);
    if (!wallbox) return fail(c, "not_found");
    const now = clock.now();
    const availability = availabilityOf(db, wallbox.id);
    const bookings = bookingsOfWallbox(db, wallbox.id);
    const blocks = blocksOfWallbox(db, wallbox.id);
    return c.json({
      id: wallbox.id,
      hostId: wallbox.hostId,
      hostName: wallbox.hostName,
      title: wallbox.title,
      description: wallbox.description,
      address: wallbox.address,
      powerKw: wallbox.powerKw,
      plug: wallbox.plug,
      pricePerKwhCents: wallbox.pricePerKwhCents,
      idleFeePerMinuteCents: wallbox.idleFeePerMinuteCents,
      availability,
      day: dayView(query.date ?? localDateOf(now), availability, bookings, blocks, now),
    });
  });

  return routes;
}
