import { describe, expect, it } from "vitest";
import { contains, overlaps } from "../../src/rules/windows.js";
import type { TimeRange } from "../../src/rules/windows.js";

function on11th([start, end]: [string, string]): TimeRange {
  return { start: `2027-01-11T${start}:00.000Z`, end: `2027-01-11T${end}:00.000Z` };
}

describe("Rule 1 — half-open windows", () => {
  it.each([
    { edge: "09:00–11:00 and 11:00–12:30 share only one instant", a: ["09:00", "11:00"], b: ["11:00", "12:30"], expected: false },
    { edge: "11:00–12:30 and 09:00–11:00, the other order", a: ["11:00", "12:30"], b: ["09:00", "11:00"], expected: false },
    { edge: "09:00–11:00 and 10:45–12:00", a: ["09:00", "11:00"], b: ["10:45", "12:00"], expected: true },
    { edge: "identical windows", a: ["09:00", "11:00"], b: ["09:00", "11:00"], expected: true },
    { edge: "09:00–12:00 contains 10:00–11:00", a: ["09:00", "12:00"], b: ["10:00", "11:00"], expected: true },
    { edge: "10:00–11:00 inside 09:00–12:00, the other order", a: ["10:00", "11:00"], b: ["09:00", "12:00"], expected: true },
  ] as { edge: string; a: [string, string]; b: [string, string]; expected: boolean }[])(
    "overlaps: $edge → $expected",
    ({ a, b, expected }) => {
      expect(overlaps(on11th(a), on11th(b))).toBe(expected);
    },
  );

  it.each([
    { edge: "08:00–18:00, start and end on its edges", inner: ["08:00", "18:00"], expected: true },
    { edge: "07:45–09:00 starts before it", inner: ["07:45", "09:00"], expected: false },
    { edge: "17:30–18:15 ends after it", inner: ["17:30", "18:15"], expected: false },
  ] as { edge: string; inner: [string, string]; expected: boolean }[])(
    "inside the window 08:00–18:00: $edge → $expected",
    ({ inner, expected }) => {
      expect(contains(on11th(["08:00", "18:00"]), on11th(inner))).toBe(expected);
    },
  );
});
