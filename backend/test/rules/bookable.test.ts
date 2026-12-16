import { describe, expect, it } from "vitest";
import { checkBookable } from "../../src/rules/bookable.js";
import type { AvailabilityWindow, BookingStatus } from "../../src/rules/bookable.js";
import type { TimeRange } from "../../src/rules/windows.js";

const MONDAY_08_TO_18: AvailabilityWindow[] = [{ weekday: 1, start: "08:00", end: "18:00" }];

const TEN_TO_ELEVEN = { start: "2027-01-11T09:00:00.000Z", end: "2027-01-11T10:00:00.000Z" }; // Mo 10:00–11:00

type Row = {
  edge: string;
  range: TimeRange;
  availability?: AvailabilityWindow[];
  bookings?: (TimeRange & { status: BookingStatus })[];
  blocks?: TimeRange[];
  expected: ReturnType<typeof checkBookable>;
};

const rows: Row[] = [
  {
    edge: "winter: 07:00Z–09:00Z is 08:00–10:00",
    range: { start: "2027-01-11T07:00:00.000Z", end: "2027-01-11T09:00:00.000Z" },
    expected: null,
  },
  {
    edge: "winter: 06:45Z–08:00Z is 07:45–09:00",
    range: { start: "2027-01-11T06:45:00.000Z", end: "2027-01-11T08:00:00.000Z" },
    expected: "outside_availability",
  },
  {
    edge: "winter: 16:30Z–17:00Z is 17:30–18:00",
    range: { start: "2027-01-11T16:30:00.000Z", end: "2027-01-11T17:00:00.000Z" },
    expected: null,
  },
  {
    edge: "winter: 17:00Z–17:30Z is 18:00–18:30",
    range: { start: "2027-01-11T17:00:00.000Z", end: "2027-01-11T17:30:00.000Z" },
    expected: "outside_availability",
  },
  {
    edge: "summer: 06:00Z–08:00Z is 08:00–10:00",
    range: { start: "2027-06-14T06:00:00.000Z", end: "2027-06-14T08:00:00.000Z" },
    expected: null,
  },
  {
    edge: "summer: 05:45Z–06:30Z is 07:45–08:30",
    range: { start: "2027-06-14T05:45:00.000Z", end: "2027-06-14T06:30:00.000Z" },
    expected: "outside_availability",
  },
  {
    edge: "summer: 15:30Z–16:00Z is 17:30–18:00",
    range: { start: "2027-06-14T15:30:00.000Z", end: "2027-06-14T16:00:00.000Z" },
    expected: null,
  },
  {
    edge: "summer: 16:00Z–16:30Z is 18:00–18:30",
    range: { start: "2027-06-14T16:00:00.000Z", end: "2027-06-14T16:30:00.000Z" },
    expected: "outside_availability",
  },
  {
    edge: "Sunday 2027-01-17, a weekday without windows",
    range: { start: "2027-01-17T09:00:00.000Z", end: "2027-01-17T10:00:00.000Z" },
    expected: "outside_availability",
  },
  {
    edge: "windows 08:00–12:00 and 13:00–18:00, booking 11:00–14:00",
    availability: [
      { weekday: 1, start: "08:00", end: "12:00" },
      { weekday: 1, start: "13:00", end: "18:00" },
    ],
    range: { start: "2027-01-11T10:00:00.000Z", end: "2027-01-11T13:00:00.000Z" },
    expected: "outside_availability",
  },
  {
    edge: "touching windows 08:00–12:00 and 12:00–18:00, booking 11:00–13:00 lies in neither",
    availability: [
      { weekday: 1, start: "08:00", end: "12:00" },
      { weekday: 1, start: "12:00", end: "18:00" },
    ],
    range: { start: "2027-01-11T10:00:00.000Z", end: "2027-01-11T12:00:00.000Z" },
    expected: "outside_availability",
  },
  {
    edge: "window Sa 10:00–14:00, booking Fr 22:00 to Sa 02:00 crosses midnight",
    availability: [{ weekday: 6, start: "10:00", end: "14:00" }],
    range: { start: "2027-01-15T21:00:00.000Z", end: "2027-01-16T01:00:00.000Z" },
    expected: "outside_availability",
  },
  {
    edge: "over a booked booking",
    range: TEN_TO_ELEVEN,
    bookings: [{ start: "2027-01-11T09:30:00.000Z", end: "2027-01-11T10:30:00.000Z", status: "booked" }],
    expected: "overlap",
  },
  {
    edge: "over a completed booking",
    range: TEN_TO_ELEVEN,
    bookings: [{ start: "2027-01-11T09:30:00.000Z", end: "2027-01-11T10:30:00.000Z", status: "completed" }],
    expected: "overlap",
  },
  {
    edge: "over only a cancelled booking",
    range: TEN_TO_ELEVEN,
    bookings: [{ start: "2027-01-11T09:30:00.000Z", end: "2027-01-11T10:30:00.000Z", status: "cancelled" }],
    expected: null,
  },
  {
    edge: "touching a booking at either end",
    range: TEN_TO_ELEVEN,
    bookings: [
      { start: "2027-01-11T08:00:00.000Z", end: "2027-01-11T09:00:00.000Z", status: "booked" },
      { start: "2027-01-11T10:00:00.000Z", end: "2027-01-11T11:00:00.000Z", status: "booked" },
    ],
    expected: null,
  },
  {
    edge: "touching a block at either end",
    range: TEN_TO_ELEVEN,
    blocks: [
      { start: "2027-01-11T08:00:00.000Z", end: "2027-01-11T09:00:00.000Z" },
      { start: "2027-01-11T10:00:00.000Z", end: "2027-01-11T11:00:00.000Z" },
    ],
    expected: null,
  },
  {
    edge: "over a block",
    range: TEN_TO_ELEVEN,
    blocks: [{ start: "2027-01-11T09:30:00.000Z", end: "2027-01-11T10:30:00.000Z" }],
    expected: "blocked",
  },
  {
    edge: "outside the window and over a block",
    range: { start: "2027-01-11T06:00:00.000Z", end: "2027-01-11T08:00:00.000Z" },
    blocks: [{ start: "2027-01-11T06:30:00.000Z", end: "2027-01-11T07:30:00.000Z" }],
    expected: "outside_availability",
  },
  {
    edge: "over a block and a booking",
    range: TEN_TO_ELEVEN,
    bookings: [{ start: "2027-01-11T09:30:00.000Z", end: "2027-01-11T10:30:00.000Z", status: "booked" }],
    blocks: [{ start: "2027-01-11T09:15:00.000Z", end: "2027-01-11T09:45:00.000Z" }],
    expected: "blocked",
  },
];

describe("Rule 2 — bookable, window Mo 08:00–18:00 unless stated", () => {
  it.each(rows)("$edge → $expected", ({ range, availability, bookings, blocks, expected }) => {
    expect(checkBookable(range, availability ?? MONDAY_08_TO_18, bookings ?? [], blocks ?? [])).toBe(expected);
  });
});
