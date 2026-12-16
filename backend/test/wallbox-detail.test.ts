import { describe, expect, it } from "vitest";
import { expectError, startApp } from "./helpers.js";

const BUSY_ON_D0 = [
  { start: "2027-01-11T08:00:00.000Z", end: "2027-01-11T10:00:00.000Z", kind: "booking" }, // Mo 09:00–11:00
  { start: "2027-01-11T10:00:00.000Z", end: "2027-01-11T11:30:00.000Z", kind: "booking" }, // Mo 11:00–12:30
  { start: "2027-01-11T13:00:00.000Z", end: "2027-01-11T15:00:00.000Z", kind: "block" }, // Mo 14:00–16:00
];

const everyDayTwice = [1, 2, 3, 4, 5, 6, 7].flatMap((weekday) => [
  { weekday, start: "07:00", end: "09:00" },
  { weekday, start: "17:00", end: "22:00" },
]);

describe("GET /api/wallboxes/:id", () => {
  it("wallbox 1 with today's day", async () => {
    const app = startApp();
    app.setNow("2027-01-10T23:30:00.000Z"); // Mo 11.01. 00:30
    const res = await app.get("/api/wallboxes/1");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: 1,
      hostId: 1,
      hostName: "Anna Becker",
      title: "Wallbox am Marktplatz",
      description: "Die Wallbox hängt im Hof hinter der Bäckerei. Einfahrt über die Marktgasse, bitte im Schritttempo.",
      address: "Marktgasse 3, Lindenau",
      powerKw: 11,
      plug: "type2",
      pricePerKwhCents: 39,
      idleFeePerMinuteCents: 5,
      availability: [
        { weekday: 1, start: "08:00", end: "18:00" },
        { weekday: 2, start: "08:00", end: "18:00" },
        { weekday: 3, start: "08:00", end: "18:00" },
        { weekday: 4, start: "08:00", end: "18:00" },
        { weekday: 5, start: "08:00", end: "18:00" },
        { weekday: 6, start: "10:00", end: "14:00" },
      ],
      day: {
        date: "2027-01-11",
        start: "2027-01-10T23:00:00.000Z", // Mo 00:00
        end: "2027-01-11T23:00:00.000Z", // Di 00:00
        windows: [{ start: "2027-01-11T07:00:00.000Z", end: "2027-01-11T17:00:00.000Z" }], // 08:00–18:00
        busy: BUSY_ON_D0,
        free: [
          { start: "2027-01-11T07:00:00.000Z", end: "2027-01-11T08:00:00.000Z" }, // 08:00–09:00
          { start: "2027-01-11T11:30:00.000Z", end: "2027-01-11T13:00:00.000Z" }, // 12:30–14:00
          { start: "2027-01-11T15:00:00.000Z", end: "2027-01-11T17:00:00.000Z" }, // 16:00–18:00
        ],
      },
    });
    const carport = await app.get("/api/wallboxes/2");
    expect(carport.status).toBe(200);
    expect(carport.body.availability, "sorted by weekday, then start").toEqual(everyDayTwice);
  });

  it("free time today starts at the next quarter hour", async () => {
    const app = startApp();
    app.setNow("2027-01-11T12:07:00.000Z"); // Mo 13:07
    const at1307 = await app.get("/api/wallboxes/1?date=2027-01-11");
    expect(at1307.status).toBe(200);
    expect(at1307.body.day.free).toEqual([
      { start: "2027-01-11T12:15:00.000Z", end: "2027-01-11T13:00:00.000Z" }, // 13:15–14:00
      { start: "2027-01-11T15:00:00.000Z", end: "2027-01-11T17:00:00.000Z" }, // 16:00–18:00
    ]);
    expect(at1307.body.day.busy).toEqual(BUSY_ON_D0);
    app.setNow("2027-01-11T12:15:00.000Z"); // Mo 13:15:00.000
    const at1315 = await app.get("/api/wallboxes/1?date=2027-01-11");
    expect(at1315.body.day.free, "strictly after now").toEqual([
      { start: "2027-01-11T12:30:00.000Z", end: "2027-01-11T13:00:00.000Z" }, // 13:30–14:00
      { start: "2027-01-11T15:00:00.000Z", end: "2027-01-11T17:00:00.000Z" }, // 16:00–18:00
    ]);
  });

  it("busy is clipped to the day and skips cancelled bookings", async () => {
    const app = startApp();
    const block = await app.post("/api/wallboxes/1/blocks", {
      start: "2027-01-11T21:00:00.000Z", // Mo 22:00
      end: "2027-01-12T09:00:00.000Z", // Di 10:00
    });
    expect(block.status).toBe(201);
    expect((await app.post("/api/bookings/4/cancel")).status).toBe(200);
    const monday = await app.get("/api/wallboxes/1?date=2027-01-11");
    expect(monday.status).toBe(200);
    expect(monday.body.day.busy, "booking 4 is cancelled, the night block ends at the day's end").toEqual([
      { start: "2027-01-11T10:00:00.000Z", end: "2027-01-11T11:30:00.000Z", kind: "booking" }, // 11:00–12:30
      { start: "2027-01-11T13:00:00.000Z", end: "2027-01-11T15:00:00.000Z", kind: "block" }, // 14:00–16:00
      { start: "2027-01-11T21:00:00.000Z", end: "2027-01-11T23:00:00.000Z", kind: "block" }, // 22:00–24:00
    ]);
    expect(monday.body.day.free).toEqual([
      { start: "2027-01-11T07:00:00.000Z", end: "2027-01-11T10:00:00.000Z" }, // 08:00–11:00
      { start: "2027-01-11T11:30:00.000Z", end: "2027-01-11T13:00:00.000Z" }, // 12:30–14:00
      { start: "2027-01-11T15:00:00.000Z", end: "2027-01-11T17:00:00.000Z" }, // 16:00–18:00
    ]);
    const tuesday = await app.get("/api/wallboxes/1?date=2027-01-12");
    expect(tuesday.body.day.busy, "the night block starts at the day's start").toEqual([
      { start: "2027-01-11T23:00:00.000Z", end: "2027-01-12T09:00:00.000Z", kind: "block" }, // Di 00:00–10:00
    ]);
    expect(tuesday.body.day.free).toEqual([
      { start: "2027-01-12T09:00:00.000Z", end: "2027-01-12T17:00:00.000Z" }, // 10:00–18:00
    ]);
  });

  it("a past day and a day without windows", async () => {
    const app = startApp();
    const pastMonday = await app.get("/api/wallboxes/3?date=2026-12-28");
    expect(pastMonday.status).toBe(200);
    expect(pastMonday.body.day.windows).toEqual([
      { start: "2026-12-28T17:00:00.000Z", end: "2026-12-28T22:00:00.000Z" }, // 18:00–23:00
    ]);
    expect(pastMonday.body.day.busy, "a completed booking counts").toEqual([
      { start: "2026-12-28T17:00:00.000Z", end: "2026-12-28T19:00:00.000Z", kind: "booking" }, // 18:00–20:00
    ]);
    expect(pastMonday.body.day.free, "a past day has nothing free").toEqual([]);
    const mondayAtBirkenweg = await app.get("/api/wallboxes/5?date=2027-01-11");
    expect(mondayAtBirkenweg.status).toBe(200);
    expect(mondayAtBirkenweg.body.day).toMatchObject({ windows: [], busy: [], free: [] });
  });

  it("summer time and both clock changes", async () => {
    const app = startApp();
    const summer = await app.get("/api/wallboxes/1?date=2027-06-14");
    expect(summer.status).toBe(200);
    expect(summer.body.day).toMatchObject({
      date: "2027-06-14",
      start: "2027-06-13T22:00:00.000Z", // Mo 00:00 summer time
      end: "2027-06-14T22:00:00.000Z",
      windows: [{ start: "2027-06-14T06:00:00.000Z", end: "2027-06-14T16:00:00.000Z" }], // 08:00–18:00
    });
    const spring = await app.get("/api/wallboxes/3?date=2027-03-28");
    expect(spring.body.day, "23 hours").toMatchObject({
      date: "2027-03-28",
      start: "2027-03-27T23:00:00.000Z", // So 00:00 winter time
      end: "2027-03-28T22:00:00.000Z", // Mo 00:00 summer time
      windows: [{ start: "2027-03-28T06:00:00.000Z", end: "2027-03-28T18:00:00.000Z" }], // 08:00–20:00
    });
    const autumn = await app.get("/api/wallboxes/3?date=2027-10-31");
    expect(autumn.body.day, "25 hours").toMatchObject({
      date: "2027-10-31",
      start: "2027-10-30T22:00:00.000Z", // So 00:00 summer time
      end: "2027-10-31T23:00:00.000Z", // Mo 00:00 winter time
      windows: [{ start: "2027-10-31T07:00:00.000Z", end: "2027-10-31T19:00:00.000Z" }], // 08:00–20:00
    });
  });

  it.each([
    { edge: "date 2027-02-30 does not exist", path: "/api/wallboxes/1?date=2027-02-30", status: 400, code: "invalid_input" },
    { edge: "date 11.01.2027", path: "/api/wallboxes/1?date=11.01.2027", status: 400, code: "invalid_input" },
    { edge: "date 2027-1-11", path: "/api/wallboxes/1?date=2027-1-11", status: 400, code: "invalid_input" },
    { edge: "unknown id 99", path: "/api/wallboxes/99", status: 404, code: "not_found" },
    { edge: "malformed id abc", path: "/api/wallboxes/abc", status: 404, code: "not_found" },
    { edge: "the query before the id", path: "/api/wallboxes/99?date=x", status: 400, code: "invalid_input" },
  ])("bad date and unknown ids: $edge", async ({ path, status, code }) => {
    expectError(await startApp().get(path), status, code);
  });
});
