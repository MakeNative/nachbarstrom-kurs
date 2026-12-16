import { Hono } from "hono";
import type { Deps } from "../app.js";
import { people } from "../db.js";

export function peopleRoutes({ db }: Deps): Hono {
  const routes = new Hono();

  routes.get("/api/people", (c) => c.json(people(db)));

  return routes;
}
