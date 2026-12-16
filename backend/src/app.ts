import type { DatabaseSync } from "node:sqlite";
import { Hono } from "hono";
import type { Clock } from "./clock.js";
import { createSchema } from "./db.js";
import { fail } from "./errors.js";
import { createPayment } from "./payment.js";
import type { Payment } from "./payment.js";
import { blockRoutes } from "./routes/blocks.js";
import { bookingRoutes } from "./routes/bookings.js";
import { hostRoutes } from "./routes/hosts.js";
import { peopleRoutes } from "./routes/people.js";
import { wallboxRoutes } from "./routes/wallboxes.js";
import { seedIfEmpty } from "./seed.js";

export type AppOptions = {
  db: DatabaseSync;
  clock: Clock;
  env: Record<string, string | undefined>;
  envFile?: string;
};

export type Deps = { db: DatabaseSync; clock: Clock; payment: Payment };

export function createApp({ db, clock, env, envFile }: AppOptions): Hono {
  createSchema(db);
  seedIfEmpty(db, clock.now());
  const deps: Deps = { db, clock, payment: createPayment(env, envFile) };
  const app = new Hono();
  app.get("/api/health", (c) => c.json({ ok: true }));
  app.route("/", peopleRoutes(deps));
  app.route("/", wallboxRoutes(deps));
  app.route("/", bookingRoutes(deps));
  app.route("/", hostRoutes(deps));
  app.route("/", blockRoutes(deps));
  app.notFound((c) => fail(c, "not_found"));
  app.onError((error, c) => {
    console.error(error);
    return fail(c, "internal");
  });
  return app;
}
