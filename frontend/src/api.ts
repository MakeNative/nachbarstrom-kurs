export type Person = { id: number; name: string; role: "host" | "driver" };

export type TimeRange = { start: string; end: string };

export type AvailabilityWindow = { weekday: number; start: string; end: string };

export type WallboxListItem = {
  id: number;
  title: string;
  address: string;
  powerKw: number;
  plug: string;
  pricePerKwhCents: number;
  idleFeePerMinuteCents: number;
  distanceKm: number;
  hostName: string;
  description: string;
  availability: AvailabilityWindow[];
};

export type Day = {
  date: string;
  start: string;
  end: string;
  windows: TimeRange[];
  busy: (TimeRange & { kind: "booking" | "block" })[];
  free: TimeRange[];
};

export type WallboxDetail = {
  id: number;
  hostId: number;
  hostName: string;
  title: string;
  description: string;
  address: string;
  powerKw: number;
  plug: string;
  pricePerKwhCents: number;
  idleFeePerMinuteCents: number;
  availability: AvailabilityWindow[];
  day: Day;
};

export type BookingStatus = "booked" | "cancelled" | "completed";

export type Completion = {
  chargedKwh: number;
  chargingEndedAt: string;
  unpluggedAt: string;
  idleMinutes: number;
  chargingPriceCents: number;
  idleFeeCents: number;
  platformFeeCents: number;
  payoutCents: number;
  totalCents: number;
};

export type Booking = {
  id: number;
  wallboxId: number;
  driverId: number;
  start: string;
  end: string;
  estimatedKwh: number;
  status: BookingStatus;
  pricePreviewCents: number;
  cancelledAt: string | null;
  cancellationFeeCents: number | null;
  completion: Completion | null;
};

export type DriverBooking = Booking & { wallboxTitle: string };

export type HostBooking = DriverBooking & { driverName: string };

export type Block = { id: number; wallboxId: number; start: string; end: string };

export type HostWallbox = { id: number; title: string; address: string; pricePerKwhCents: number; blocks: Block[] };

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export function toApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError(0, "other");
}

async function send(method: string, path: string, body?: unknown): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "no_connection");
  }
  if (!response.ok) throw new ApiError(response.status, await errorCodeOf(response));
  return response;
}

async function errorCodeOf(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: unknown };
    return typeof body.error === "string" ? body.error : "other";
  } catch {
    return "other";
  }
}

async function getJson<T>(path: string): Promise<T> {
  return (await send("GET", path)).json();
}

async function postJson<T>(path: string, body?: unknown): Promise<T> {
  return (await send("POST", path, body)).json();
}

export function getPeople(): Promise<Person[]> {
  return getJson("/api/people");
}

export function getNearbyWallboxes(lat: number, lng: number, radiusKm: number): Promise<WallboxListItem[]> {
  return getJson(`/api/wallboxes?lat=${lat}&lng=${lng}&radiusKm=${radiusKm}`);
}

export function getWallbox(id: string, date: string): Promise<WallboxDetail> {
  return getJson(`/api/wallboxes/${encodeURIComponent(id)}?date=${date}`);
}

export function createBooking(input: {
  wallboxId: number;
  driverId: number;
  start: string;
  end: string;
  estimatedKwh: number;
}): Promise<Booking> {
  return postJson("/api/bookings", input);
}

export function getDriverBookings(driverId: number): Promise<DriverBooking[]> {
  return getJson(`/api/bookings?driverId=${driverId}`);
}

export function cancelBooking(id: number): Promise<Booking> {
  return postJson(`/api/bookings/${id}/cancel`);
}

export function getHostWallboxes(hostId: number): Promise<HostWallbox[]> {
  return getJson(`/api/hosts/${hostId}/wallboxes`);
}

export function getHostBookings(hostId: number): Promise<HostBooking[]> {
  return getJson(`/api/hosts/${hostId}/bookings`);
}

export function createBlock(wallboxId: number, range: TimeRange): Promise<Block> {
  return postJson(`/api/wallboxes/${wallboxId}/blocks`, range);
}

export async function deleteBlock(id: number): Promise<void> {
  await send("DELETE", `/api/blocks/${id}`);
}
