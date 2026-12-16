import { DatabaseSync } from "node:sqlite";
import { format } from "node:util";
import { afterEach, expect, vi } from "vitest";
import { createApp } from "../src/app.js";
import type { Clock } from "../src/clock.js";

export const T0 = "2027-01-04T09:00:00.000Z";

export const TEST_PAYMENT_KEY = "sk_test_from_the_test_environment";

export const NOT_SET_LINE =
  "[payment] PAYMENT_API_KEY not set, copy .env.example to .env (payments are simulated either way)";

export const freeWindowBooking = {
  wallboxId: 1,
  driverId: 4,
  start: "2027-01-11T16:00:00+01:00",
  end: "2027-01-11T18:00:00+01:00",
  estimatedKwh: 20,
};

export const COMPLETION_NOW = "2027-01-11T10:45:00.000Z";

export const completionOfBooking4 = {
  chargedKwh: 5,
  chargingEndedAt: "2027-01-11T09:50:00.000Z",
  unpluggedAt: "2027-01-11T10:32:00.000Z",
};

export const EARLY_COMPLETION_NOW = "2027-01-11T08:30:00.000Z";

export const earlyCompletionOfBooking4 = {
  chargedKwh: 5,
  chargingEndedAt: "2027-01-11T08:20:00.000Z",
  unpluggedAt: "2027-01-11T08:25:00.000Z",
};

export const block1 = {
  id: 1,
  wallboxId: 1,
  start: "2027-01-11T13:00:00.000Z", // Mo 14:00
  end: "2027-01-11T15:00:00.000Z", // Mo 16:00
};

type Stream = "stdout" | "stderr";

const captured: { stream: Stream; line: string }[] = [];
let capturing = false;

function capture(method: "log" | "info" | "debug" | "warn" | "error", stream: Stream) {
  vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
    for (const line of format(...args).split("\n")) captured.push({ stream, line });
  });
}

function captureConsole() {
  if (capturing) return;
  capturing = true;
  capture("log", "stdout");
  capture("info", "stdout");
  capture("debug", "stdout");
  capture("warn", "stderr");
  capture("error", "stderr");
}

afterEach(() => {
  vi.restoreAllMocks();
  captured.length = 0;
  capturing = false;
});

export class RawBody {
  text: string;
  constructor(text: string) {
    this.text = text;
  }
}

export const brokenJson = new RawBody('{"wallboxId": 1,');

export type ApiResponse = { status: number; body: any; text: string };

function parseJson(text: string): unknown {
  if (text === "") return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

type StartOptions = {
  now?: string;
  db?: DatabaseSync;
  env?: Record<string, string | undefined>;
  envFile?: string;
};

export function startApp({
  now = T0,
  db = new DatabaseSync(":memory:"),
  env = { PAYMENT_API_KEY: TEST_PAYMENT_KEY },
  envFile,
}: StartOptions = {}) {
  captureConsole();
  let current = now;
  const clock: Clock = { now: () => current };
  const app = createApp({ db, clock, env, envFile });

  async function send(method: string, path: string, body?: unknown): Promise<ApiResponse> {
    const init: RequestInit = { method };
    if (body !== undefined) {
      init.headers = { "Content-Type": "application/json" };
      init.body = body instanceof RawBody ? body.text : JSON.stringify(body);
    }
    const response = await app.request(path, init);
    const text = await response.text();
    return { status: response.status, body: parseJson(text), text };
  }

  return {
    db,
    get: (path: string) => send("GET", path),
    post: (path: string, body?: unknown) => send("POST", path, body),
    del: (path: string) => send("DELETE", path),
    setNow(instant: string) {
      current = instant;
    },
    paymentLines: () =>
      captured.filter(({ stream, line }) => stream === "stdout" && line.startsWith("[payment]")).map(({ line }) => line),
    logLines: (stream?: Stream) =>
      captured.filter((entry) => stream === undefined || entry.stream === stream).map(({ line }) => line),
  };
}

export type TestApp = ReturnType<typeof startApp>;

export function expectError(res: ApiResponse, status: number, code: string) {
  expect({ status: res.status, body: res.body }).toEqual({
    status,
    body: { error: code, message: expect.stringMatching(/\S/) },
  });
}

export function idsOf(list: unknown): unknown {
  return Array.isArray(list) ? list.map((item: { id: number }) => item.id) : list;
}

export function outcome(res: ApiResponse): string {
  return res.status === 201 ? "201" : `${res.status} ${res.body?.error}`;
}

export async function blocksOfWallbox(app: TestApp, hostId: number, wallboxId: number): Promise<unknown> {
  const res = await app.get(`/api/hosts/${hostId}/wallboxes`);
  return Array.isArray(res.body) ? res.body.find((wallbox) => wallbox.id === wallboxId)?.blocks : res.body;
}
