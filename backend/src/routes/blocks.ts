import { Hono } from "hono";
import { z } from "zod";
import type { Deps } from "../app.js";
import { bookingsOfWallbox, deleteBlock, insertBlock, wallboxById } from "../db.js";
import { fail } from "../errors.js";
import { instant, pathId, readBody } from "../input.js";
import { checkBlock } from "../rules/blocks.js";

const blockBody = z.object({ start: instant, end: instant });

export function blockRoutes({ db, clock }: Deps): Hono {
  const routes = new Hono();

  routes.post("/api/wallboxes/:id/blocks", async (c) => {
    const range = await readBody(c, blockBody);
    if (!range) return fail(c, "invalid_input");
    const id = pathId(c);
    const wallbox = id === undefined ? undefined : wallboxById(db, id);
    if (!wallbox) return fail(c, "not_found");
    const refusal = checkBlock(range, bookingsOfWallbox(db, wallbox.id), clock.now());
    if (refusal) return fail(c, refusal);
    return c.json(insertBlock(db, wallbox.id, range), 201);
  });

  routes.delete("/api/blocks/:id", (c) => {
    const id = pathId(c);
    if (id === undefined || !deleteBlock(db, id)) return fail(c, "not_found");
    return c.body(null, 204);
  });

  return routes;
}
