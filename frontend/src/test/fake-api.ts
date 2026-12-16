import { act } from "@testing-library/react";
import { onTestFinished, vi } from "vitest";
import {
  driverBookings,
  hostBookings,
  hostWallboxes,
  nearbyWithin,
  people,
  wallbox1,
  wallbox2,
} from "./sample-data";

export type Answer = { status: number; body?: unknown };

export type RecordedRequest = { method: string; url: string; route: string; body: unknown };

export type Release = (answer?: Answer) => Promise<void>;

export const DEVELOPER_MESSAGE = "English message for developers that the page never shows";

export function ok(body: unknown): Answer {
  return { status: 200, body };
}

export function apiError(status: number, code: string): Answer {
  return { status, body: { error: code, message: `${DEVELOPER_MESSAGE}: ${code}` } };
}

export function nearbyRoute(radiusKm: number): string {
  return `GET /api/wallboxes?lat=51.1&lng=10.2&radiusKm=${radiusKm}`;
}

export function dayRoute(wallboxId: number, date: string): string {
  return `GET /api/wallboxes/${wallboxId}?date=${date}`;
}

function sampleAnswers(): [string, Answer][] {
  return [
    ["GET /api/people", ok(people)],
    ...[5, 10, 20].map((radiusKm): [string, Answer] => [nearbyRoute(radiusKm), ok(nearbyWithin(radiusKm))]),
    [dayRoute(1, "2027-01-11"), ok(wallbox1)],
    [dayRoute(2, "2027-01-11"), ok(wallbox2)],
    ...[4, 5, 6].map((driverId): [string, Answer] => [
      `GET /api/bookings?driverId=${driverId}`,
      ok(driverBookings(driverId)),
    ]),
    ...[1, 2, 3].flatMap((hostId): [string, Answer][] => [
      [`GET /api/hosts/${hostId}/wallboxes`, ok(hostWallboxes[hostId])],
      [`GET /api/hosts/${hostId}/bookings`, ok(hostBookings(hostId))],
    ]),
  ];
}

function routeKey(method: string, url: string): string {
  const parsed = new URL(url, "http://localhost");
  const query = new URLSearchParams(parsed.search);
  query.sort();
  const search = query.toString();
  return `${method.toUpperCase()} ${parsed.pathname}${search ? `?${search}` : ""}`;
}

function normalize(route: string): string {
  const [method, url] = route.split(" ");
  return routeKey(method, url);
}

function parseBody(body: BodyInit | null | undefined): unknown {
  if (typeof body !== "string") return undefined;
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

function toResponse({ status, body }: Answer): Response {
  if (body === undefined) return new Response(null, { status });
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const OFFLINE = Symbol("offline");

export function fakeApi() {
  const answers = new Map<string, Answer | typeof OFFLINE>(
    sampleAnswers().map(([route, answer]) => [normalize(route), answer]),
  );
  const armedHolds = new Map<string, number>();
  const heldRequests = new Map<string, ((answer?: Answer) => void)[]>();
  const requests: RecordedRequest[] = [];
  const unanswered: string[] = [];

  function settle(route: string, answer: Answer | typeof OFFLINE | undefined): Promise<Response> {
    if (answer === OFFLINE) return Promise.reject(new TypeError("Failed to fetch"));
    if (answer === undefined) {
      unanswered.push(route);
      return Promise.reject(new TypeError(`fake API has no answer for ${route}`));
    }
    return Promise.resolve(toResponse(answer));
  }

  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL, init: RequestInit = {}) => {
      const method = init.method ?? (input instanceof Request ? input.method : "GET");
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      const route = routeKey(method, url);
      requests.push({ method: method.toUpperCase(), url, route, body: parseBody(init.body) });
      const armed = armedHolds.get(route) ?? 0;
      if (armed === 0) return settle(route, answers.get(route));
      armedHolds.set(route, armed - 1);
      return new Promise<Response>((resolve, reject) => {
        const waiting = heldRequests.get(route) ?? [];
        heldRequests.set(route, waiting);
        waiting.push((answer) => settle(route, answer ?? answers.get(route)).then(resolve, reject));
        init.signal?.addEventListener("abort", () =>
          reject(new DOMException("The operation was aborted.", "AbortError")),
        );
      });
    }),
  );

  onTestFinished(() => {
    if (unanswered.length > 0) {
      throw new Error(`fake API got requests it has no answer for: ${unanswered.join(", ")}`);
    }
  });

  return {
    requests,
    on(route: string, answer: Answer) {
      answers.set(normalize(route), answer);
    },
    offline(route: string) {
      answers.set(normalize(route), OFFLINE);
    },
    hold(route: string): Release {
      const key = normalize(route);
      armedHolds.set(key, (armedHolds.get(key) ?? 0) + 1);
      return async (answer) => {
        const deliver = heldRequests.get(key)?.shift();
        if (!deliver) armedHolds.set(key, Math.max(0, (armedHolds.get(key) ?? 0) - 1));
        await act(async () => {
          deliver?.(answer);
          await new Promise((resolve) => setTimeout(resolve, 0));
        });
      };
    },
    count(route: string): number {
      const key = normalize(route);
      return requests.filter((request) => request.route === key).length;
    },
    bodies(route: string): unknown[] {
      const key = normalize(route);
      return requests.filter((request) => request.route === key).map((request) => request.body);
    },
    routes(): string[] {
      return requests.map((request) => request.route);
    },
  };
}

export type FakeApi = ReturnType<typeof fakeApi>;
