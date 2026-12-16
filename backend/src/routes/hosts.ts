import { Hono } from "hono";
import type { Context } from "hono";
import type { Deps } from "../app.js";
import { blocksEndingAfter, bookingsOfHost, personById, wallboxesOfHost } from "../db.js";
import { fail } from "../errors.js";
import { pathId } from "../input.js";

export function hostRoutes({ db, clock }: Deps): Hono {
  const routes = new Hono();

  function hostInPath(c: Context) {
    const id = pathId(c);
    const person = id === undefined ? undefined : personById(db, id);
    return person?.role === "host" ? person : undefined;
  }

  routes.get("/api/hosts/:id/wallboxes", (c) => {
    const host = hostInPath(c);
    if (!host) return fail(c, "not_found");
    const now = clock.now();
    return c.json(
      wallboxesOfHost(db, host.id).map((wallbox) => ({
        id: wallbox.id,
        title: wallbox.title,
        address: wallbox.address,
        pricePerKwhCents: wallbox.pricePerKwhCents,
        blocks: blocksEndingAfter(db, wallbox.id, now),
      })),
    );
  });

  routes.get("/api/hosts/:id/bookings", (c) => {
    const host = hostInPath(c);
    if (!host) return fail(c, "not_found");
    return c.json(bookingsOfHost(db, host.id));
  });

  return routes;
}
