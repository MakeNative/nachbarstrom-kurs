import { describe, expect, it } from "vitest";
import { checkBlock } from "../../src/rules/blocks.js";
import type { BookingStatus } from "../../src/rules/bookable.js";

const NOW = "2027-01-11T06:00:00.000Z";

function at(time: string): string {
  return `2027-01-11T${time}:00.000Z`;
}

function booking(start: string, end: string, status: BookingStatus) {
  return { start: at(start), end: at(end), status };
}

type Row = {
  edge: string;
  start: string;
  end: string;
  bookings?: ReturnType<typeof booking>[];
  expected: ReturnType<typeof checkBlock>;
};

const rows: Row[] = [
  { edge: "over a booked booking", start: at("09:00"), end: at("10:00"), bookings: [booking("09:30", "10:30", "booked")], expected: "overlap" },
  {
    edge: "over a completed booking that ends after the block's start",
    start: at("09:00"),
    end: at("10:00"),
    bookings: [booking("08:00", "09:30", "completed")],
    expected: "overlap",
  },
  { edge: "over only a cancelled booking", start: at("09:00"), end: at("10:00"), bookings: [booking("09:30", "10:30", "cancelled")], expected: null },
  { edge: "11:00–12:00 right after a booking 09:00–11:00", start: at("11:00"), end: at("12:00"), bookings: [booking("09:00", "11:00", "booked")], expected: null },
  { edge: "ending when a booking starts", start: at("08:00"), end: at("09:00"), bookings: [booking("09:00", "10:00", "booked")], expected: null },
  { edge: "end equal to start", start: at("09:00"), end: at("09:00"), expected: "end_before_start" },
  { edge: "off the quarter hour", start: at("09:10"), end: at("10:00"), expected: "not_quarter_hour" },
  { edge: "start equal to now", start: at("06:00"), end: at("07:00"), expected: "start_in_past" },
  { edge: "order: end before start and off the quarter hour", start: at("09:10"), end: at("09:05"), expected: "end_before_start" },
  { edge: "order: off the quarter hour and in the past", start: at("05:10"), end: at("05:30"), expected: "not_quarter_hour" },
  {
    edge: "order: in the past and over a booking",
    start: at("05:00"),
    end: at("06:30"),
    bookings: [booking("05:30", "06:30", "booked")],
    expected: "start_in_past",
  },
  { edge: "any length: 15 minutes", start: at("09:00"), end: at("09:15"), expected: null },
  { edge: "any length: three days", start: at("09:00"), end: "2027-01-14T09:00:00.000Z", expected: null },
];

describe("Rule 8 — blocks, now 2027-01-11T06:00Z", () => {
  it.each(rows)("$edge → $expected", ({ start, end, bookings, expected }) => {
    expect(checkBlock({ start, end }, bookings ?? [], NOW)).toBe(expected);
  });
});
