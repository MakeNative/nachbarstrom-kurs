import { describe, expect, it } from "vitest";
import { checkDuration } from "../../src/rules/duration.js";

const NOW = "2027-01-11T06:00:00.000Z";

type Row = { edge: string; start: string; end: string; now?: string; expected: ReturnType<typeof checkDuration> };

const rows: Row[] = [
  { edge: "30 minutes", start: "2027-01-11T07:00:00.000Z", end: "2027-01-11T07:30:00.000Z", expected: null },
  { edge: "15 minutes", start: "2027-01-11T07:00:00.000Z", end: "2027-01-11T07:15:00.000Z", expected: "invalid_duration" },
  { edge: "8 hours", start: "2027-01-11T07:00:00.000Z", end: "2027-01-11T15:00:00.000Z", expected: null },
  { edge: "8 hours 15 minutes", start: "2027-01-11T07:00:00.000Z", end: "2027-01-11T15:15:00.000Z", expected: "invalid_duration" },
  { edge: "end equal to start", start: "2027-01-11T07:00:00.000Z", end: "2027-01-11T07:00:00.000Z", expected: "end_before_start" },
  { edge: "end before start", start: "2027-01-11T08:00:00.000Z", end: "2027-01-11T07:00:00.000Z", expected: "end_before_start" },
  { edge: "start 07:10", start: "2027-01-11T07:10:00.000Z", end: "2027-01-11T08:00:00.000Z", expected: "not_quarter_hour" },
  { edge: "start 07:15:30", start: "2027-01-11T07:15:30.000Z", end: "2027-01-11T08:00:00.000Z", expected: "not_quarter_hour" },
  { edge: "start 07:15:00.001", start: "2027-01-11T07:15:00.001Z", end: "2027-01-11T08:00:00.000Z", expected: "not_quarter_hour" },
  { edge: "end 08:10", start: "2027-01-11T07:00:00.000Z", end: "2027-01-11T08:10:00.000Z", expected: "not_quarter_hour" },
  {
    edge: "now 08:00:00.000, start 08:00 is not in the future",
    start: "2027-01-11T08:00:00.000Z",
    end: "2027-01-11T09:00:00.000Z",
    now: "2027-01-11T08:00:00.000Z",
    expected: "start_in_past",
  },
  {
    edge: "now 08:00:00.000, start 08:15",
    start: "2027-01-11T08:15:00.000Z",
    end: "2027-01-11T09:15:00.000Z",
    now: "2027-01-11T08:00:00.000Z",
    expected: null,
  },
  {
    edge: "now 07:59:59.999, start 08:00",
    start: "2027-01-11T08:00:00.000Z",
    end: "2027-01-11T09:00:00.000Z",
    now: "2027-01-11T07:59:59.999Z",
    expected: null,
  },
  {
    edge: "spring 2027-03-28: local 00:00–09:00 is 8 hours of real time",
    start: "2027-03-27T23:00:00.000Z",
    end: "2027-03-28T07:00:00.000Z",
    expected: null,
  },
  {
    edge: "autumn 2027-10-31: local 00:00–07:00 is 8 hours of real time",
    start: "2027-10-30T22:00:00.000Z",
    end: "2027-10-31T06:00:00.000Z",
    expected: null,
  },
  {
    edge: "autumn 2027-10-31: local 00:00–07:15 is 8 hours 15 minutes",
    start: "2027-10-30T22:00:00.000Z",
    end: "2027-10-31T06:15:00.000Z",
    expected: "invalid_duration",
  },
  {
    edge: "order: end before start and off the quarter hour",
    start: "2027-01-11T07:10:00.000Z",
    end: "2027-01-11T07:05:00.000Z",
    expected: "end_before_start",
  },
  {
    edge: "order: 07:10–07:20 is off the quarter hour and too short",
    start: "2027-01-11T07:10:00.000Z",
    end: "2027-01-11T07:20:00.000Z",
    expected: "not_quarter_hour",
  },
  {
    edge: "order: a past 15-minute window",
    start: "2027-01-11T05:00:00.000Z",
    end: "2027-01-11T05:15:00.000Z",
    expected: "invalid_duration",
  },
];

describe("Rule 3 — duration, now 2027-01-11T06:00Z unless stated", () => {
  it.each(rows)("$edge → $expected", ({ start, end, now, expected }) => {
    expect(checkDuration({ start, end }, now ?? NOW)).toBe(expected);
  });
});
