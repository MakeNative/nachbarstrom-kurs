import { serve } from "@hono/node-server";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { systemClock } from "./clock.js";

const db = new DatabaseSync(fileURLToPath(new URL("../data/nachbarstrom.db", import.meta.url)));
const envFile = fileURLToPath(new URL("../../.env", import.meta.url));
const port = Number(process.env.PORT ?? 3001);
serve({ fetch: createApp({ db, clock: systemClock, env: process.env, envFile }).fetch, port });
console.log(`nachbarstrom backend on http://localhost:${port}`);
