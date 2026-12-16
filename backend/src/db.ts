import type { DatabaseSync } from "node:sqlite";
import type { AvailabilityWindow, BookingStatus } from "./rules/bookable.js";
import type { Completion } from "./rules/completion.js";
import type { TimeRange } from "./rules/windows.js";

export type Person = { id: number; name: string; role: "host" | "driver" };

export type Wallbox = {
  id: number;
  hostId: number;
  hostName: string;
  title: string;
  description: string;
  address: string;
  lat: number;
  lng: number;
  powerKw: number;
  plug: string;
  pricePerKwhCents: number;
  idleFeePerMinuteCents: number;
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

export type NewBooking = Pick<Booking, "wallboxId" | "driverId" | "start" | "end" | "estimatedKwh" | "pricePreviewCents">;

export type CompletedBooking = Booking & { status: "completed"; completion: Completion };

export type Block = { id: number; wallboxId: number; start: string; end: string };

export function createSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS people (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('host', 'driver'))
    );
    CREATE TABLE IF NOT EXISTS wallboxes (
      id INTEGER PRIMARY KEY,
      host_id INTEGER NOT NULL REFERENCES people (id),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      address TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      power_kw INTEGER NOT NULL,
      plug TEXT NOT NULL,
      price_per_kwh_cents INTEGER NOT NULL,
      idle_fee_per_minute_cents INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS availability (
      wallbox_id INTEGER NOT NULL REFERENCES wallboxes (id),
      weekday INTEGER NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      wallbox_id INTEGER NOT NULL REFERENCES wallboxes (id),
      driver_id INTEGER NOT NULL REFERENCES people (id),
      starts_at TEXT NOT NULL,
      ends_at TEXT NOT NULL,
      estimated_kwh REAL NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('booked', 'cancelled', 'completed')),
      price_preview_cents INTEGER NOT NULL,
      cancelled_at TEXT,
      cancellation_fee_cents INTEGER,
      charged_kwh REAL,
      charging_ended_at TEXT,
      unplugged_at TEXT,
      idle_minutes INTEGER,
      charging_price_cents INTEGER,
      idle_fee_cents INTEGER,
      platform_fee_cents INTEGER,
      payout_cents INTEGER,
      total_cents INTEGER
    );
    CREATE TABLE IF NOT EXISTS blocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      wallbox_id INTEGER NOT NULL REFERENCES wallboxes (id),
      starts_at TEXT NOT NULL,
      ends_at TEXT NOT NULL
    );
  `);
}

export function hasPeople(db: DatabaseSync): boolean {
  return db.prepare("SELECT 1 FROM people LIMIT 1").get() !== undefined;
}

export function people(db: DatabaseSync): Person[] {
  return db.prepare("SELECT id, name, role FROM people ORDER BY id").all() as Person[];
}

export function personById(db: DatabaseSync, id: number): Person | undefined {
  return db.prepare("SELECT id, name, role FROM people WHERE id = ?").get(id) as Person | undefined;
}

export function insertPerson(db: DatabaseSync, person: Person): void {
  db.prepare("INSERT INTO people (id, name, role) VALUES (?, ?, ?)").run(person.id, person.name, person.role);
}

const SELECT_WALLBOXES = `
  SELECT wallboxes.id, host_id AS hostId, people.name AS hostName, title, description, address, lat, lng,
    power_kw AS powerKw, plug, price_per_kwh_cents AS pricePerKwhCents,
    idle_fee_per_minute_cents AS idleFeePerMinuteCents
  FROM wallboxes JOIN people ON people.id = wallboxes.host_id`;

export function wallboxes(db: DatabaseSync): Wallbox[] {
  return db.prepare(`${SELECT_WALLBOXES} ORDER BY wallboxes.id`).all() as Wallbox[];
}

export function wallboxById(db: DatabaseSync, id: number): Wallbox | undefined {
  return db.prepare(`${SELECT_WALLBOXES} WHERE wallboxes.id = ?`).get(id) as Wallbox | undefined;
}

export function wallboxesOfHost(db: DatabaseSync, hostId: number): Wallbox[] {
  return db.prepare(`${SELECT_WALLBOXES} WHERE host_id = ? ORDER BY wallboxes.id`).all(hostId) as Wallbox[];
}

export function insertWallbox(
  db: DatabaseSync,
  wallbox: Omit<Wallbox, "hostName">,
  availability: AvailabilityWindow[],
): void {
  db.prepare(
    `INSERT INTO wallboxes (id, host_id, title, description, address, lat, lng, power_kw, plug,
      price_per_kwh_cents, idle_fee_per_minute_cents) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    wallbox.id,
    wallbox.hostId,
    wallbox.title,
    wallbox.description,
    wallbox.address,
    wallbox.lat,
    wallbox.lng,
    wallbox.powerKw,
    wallbox.plug,
    wallbox.pricePerKwhCents,
    wallbox.idleFeePerMinuteCents,
  );
  const insertWindow = db.prepare(
    "INSERT INTO availability (wallbox_id, weekday, start_time, end_time) VALUES (?, ?, ?, ?)",
  );
  for (const window of availability) insertWindow.run(wallbox.id, window.weekday, window.start, window.end);
}

export function availabilityOf(db: DatabaseSync, wallboxId: number): AvailabilityWindow[] {
  return db
    .prepare(
      `SELECT weekday, start_time AS start, end_time AS end FROM availability
      WHERE wallbox_id = ? ORDER BY weekday, start_time`,
    )
    .all(wallboxId) as AvailabilityWindow[];
}

const SELECT_BOOKINGS = `
  SELECT bookings.id, wallbox_id AS wallboxId, driver_id AS driverId, starts_at AS start, ends_at AS end,
    estimated_kwh AS estimatedKwh, status, price_preview_cents AS pricePreviewCents,
    cancelled_at AS cancelledAt, cancellation_fee_cents AS cancellationFeeCents,
    charged_kwh AS chargedKwh, charging_ended_at AS chargingEndedAt, unplugged_at AS unpluggedAt,
    idle_minutes AS idleMinutes, charging_price_cents AS chargingPriceCents, idle_fee_cents AS idleFeeCents,
    platform_fee_cents AS platformFeeCents, payout_cents AS payoutCents, total_cents AS totalCents,
    wallboxes.title AS wallboxTitle, people.name AS driverName
  FROM bookings
    JOIN wallboxes ON wallboxes.id = bookings.wallbox_id
    JOIN people ON people.id = bookings.driver_id`;

type CompletionColumns = { [Field in keyof Completion]: Completion[Field] | null };

type BookingRow = Omit<Booking, "completion"> & CompletionColumns & { wallboxTitle: string; driverName: string };

function toBooking(row: BookingRow): Booking {
  const completion = {
    chargedKwh: row.chargedKwh,
    chargingEndedAt: row.chargingEndedAt,
    unpluggedAt: row.unpluggedAt,
    idleMinutes: row.idleMinutes,
    chargingPriceCents: row.chargingPriceCents,
    idleFeeCents: row.idleFeeCents,
    platformFeeCents: row.platformFeeCents,
    payoutCents: row.payoutCents,
    totalCents: row.totalCents,
  };
  return {
    id: row.id,
    wallboxId: row.wallboxId,
    driverId: row.driverId,
    start: row.start,
    end: row.end,
    estimatedKwh: row.estimatedKwh,
    status: row.status,
    pricePreviewCents: row.pricePreviewCents,
    cancelledAt: row.cancelledAt,
    cancellationFeeCents: row.cancellationFeeCents,
    completion: row.status === "completed" ? (completion as Completion) : null,
  };
}

export function bookingById(db: DatabaseSync, id: number): Booking | undefined {
  const row = db.prepare(`${SELECT_BOOKINGS} WHERE bookings.id = ?`).get(id) as BookingRow | undefined;
  return row && toBooking(row);
}

export function bookingsOfWallbox(db: DatabaseSync, wallboxId: number): Booking[] {
  const rows = db
    .prepare(`${SELECT_BOOKINGS} WHERE bookings.wallbox_id = ? ORDER BY starts_at, bookings.id`)
    .all(wallboxId) as BookingRow[];
  return rows.map(toBooking);
}

export function bookingsOfDriver(db: DatabaseSync, driverId: number): (Booking & { wallboxTitle: string })[] {
  const rows = db
    .prepare(`${SELECT_BOOKINGS} WHERE bookings.driver_id = ? ORDER BY starts_at, bookings.id`)
    .all(driverId) as BookingRow[];
  return rows.map((row) => ({ ...toBooking(row), wallboxTitle: row.wallboxTitle }));
}

export function bookingsOfHost(
  db: DatabaseSync,
  hostId: number,
): (Booking & { wallboxTitle: string; driverName: string })[] {
  const rows = db
    .prepare(`${SELECT_BOOKINGS} WHERE wallboxes.host_id = ? ORDER BY starts_at, bookings.id`)
    .all(hostId) as BookingRow[];
  return rows.map((row) => ({ ...toBooking(row), wallboxTitle: row.wallboxTitle, driverName: row.driverName }));
}

export function insertBooking(db: DatabaseSync, booking: NewBooking): Booking {
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO bookings (wallbox_id, driver_id, starts_at, ends_at, estimated_kwh, status, price_preview_cents)
      VALUES (?, ?, ?, ?, ?, 'booked', ?)`,
    )
    .run(booking.wallboxId, booking.driverId, booking.start, booking.end, booking.estimatedKwh, booking.pricePreviewCents);
  return {
    id: Number(lastInsertRowid),
    wallboxId: booking.wallboxId,
    driverId: booking.driverId,
    start: booking.start,
    end: booking.end,
    estimatedKwh: booking.estimatedKwh,
    status: "booked",
    pricePreviewCents: booking.pricePreviewCents,
    cancelledAt: null,
    cancellationFeeCents: null,
    completion: null,
  };
}

export function cancelBooking(
  db: DatabaseSync,
  booking: Booking,
  cancelledAt: string,
  cancellationFeeCents: number,
): Booking {
  db.prepare(
    "UPDATE bookings SET status = 'cancelled', cancelled_at = ?, cancellation_fee_cents = ? WHERE id = ?",
  ).run(cancelledAt, cancellationFeeCents, booking.id);
  return { ...booking, status: "cancelled", cancelledAt, cancellationFeeCents };
}

export function completeBooking(db: DatabaseSync, booking: Booking, completion: Completion): CompletedBooking {
  db.prepare(
    `UPDATE bookings SET status = 'completed', charged_kwh = ?, charging_ended_at = ?, unplugged_at = ?,
      idle_minutes = ?, charging_price_cents = ?, idle_fee_cents = ?, platform_fee_cents = ?, payout_cents = ?,
      total_cents = ? WHERE id = ?`,
  ).run(
    completion.chargedKwh,
    completion.chargingEndedAt,
    completion.unpluggedAt,
    completion.idleMinutes,
    completion.chargingPriceCents,
    completion.idleFeeCents,
    completion.platformFeeCents,
    completion.payoutCents,
    completion.totalCents,
    booking.id,
  );
  return { ...booking, status: "completed", completion };
}

const SELECT_BLOCKS = "SELECT id, wallbox_id AS wallboxId, starts_at AS start, ends_at AS end FROM blocks";

export function blocksOfWallbox(db: DatabaseSync, wallboxId: number): Block[] {
  return db.prepare(`${SELECT_BLOCKS} WHERE wallbox_id = ? ORDER BY starts_at, id`).all(wallboxId) as Block[];
}

export function blocksEndingAfter(db: DatabaseSync, wallboxId: number, instant: string): Block[] {
  return db
    .prepare(`${SELECT_BLOCKS} WHERE wallbox_id = ? AND ends_at > ? ORDER BY starts_at, id`)
    .all(wallboxId, instant) as Block[];
}

export function insertBlock(db: DatabaseSync, wallboxId: number, range: TimeRange): Block {
  const { lastInsertRowid } = db
    .prepare("INSERT INTO blocks (wallbox_id, starts_at, ends_at) VALUES (?, ?, ?)")
    .run(wallboxId, range.start, range.end);
  return { id: Number(lastInsertRowid), wallboxId, start: range.start, end: range.end };
}

export function deleteBlock(db: DatabaseSync, id: number): boolean {
  return db.prepare("DELETE FROM blocks WHERE id = ?").run(id).changes > 0;
}
