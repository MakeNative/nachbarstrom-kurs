import type { TimeRange } from "./windows.js";

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

const berlinWallClock = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Berlin",
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function wallClockAt(ms: number): Record<string, string> {
  const parts: Record<string, string> = {};
  for (const { type, value } of berlinWallClock.formatToParts(ms)) parts[type] = value;
  return parts;
}

function calendarMs(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function offsetAt(ms: number): number {
  const { year, month, day, hour, minute, second } = wallClockAt(ms);
  const wallClockMs = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second));
  return Math.round((wallClockMs - ms) / MINUTE_MS) * MINUTE_MS;
}

export function localDate(instant: string): string {
  const { year, month, day } = wallClockAt(Date.parse(instant));
  return `${year}-${month}-${day}`;
}

export function localTime(instant: string): string {
  const { hour, minute } = wallClockAt(Date.parse(instant));
  return `${hour}:${minute}`;
}

export function weekdayOf(date: string): number {
  const sundayIsZero = new Date(calendarMs(date)).getUTCDay();
  return sundayIsZero === 0 ? 7 : sundayIsZero;
}

export function addDays(date: string, days: number): string {
  return new Date(calendarMs(date) + days * DAY_MS).toISOString().slice(0, 10);
}

export function toUtc(date: string, time: string): string {
  const [hour, minute] = time.split(":").map(Number);
  const wallClockMs = calendarMs(date) + (hour * 60 + minute) * MINUTE_MS;
  const offsetBefore = offsetAt(wallClockMs - DAY_MS);
  const offsetAfter = offsetAt(wallClockMs + DAY_MS);
  const occurrences = [wallClockMs - offsetBefore, wallClockMs - offsetAfter].filter(
    (ms) => offsetAt(ms) === wallClockMs - ms,
  );
  const instant = occurrences.length > 0 ? Math.min(...occurrences) : wallClockMs - offsetBefore;
  return new Date(instant).toISOString();
}

export function dayBounds(date: string): TimeRange {
  return { start: toUtc(date, "00:00"), end: toUtc(addDays(date, 1), "00:00") };
}
