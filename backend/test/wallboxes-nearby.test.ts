import { describe, expect, it } from "vitest";
import { expectError, idsOf, startApp } from "./helpers.js";

const AROUND_THE_MARKTPLATZ = "/api/wallboxes?lat=51.1&lng=10.2";

const sampleWallboxes = [
  { id: 1, title: "Wallbox am Marktplatz", powerKw: 11, pricePerKwhCents: 39, idleFeePerMinuteCents: 5, distanceKm: 0.3 },
  { id: 2, title: "Carport Lindenstraße", powerKw: 22, pricePerKwhCents: 45, idleFeePerMinuteCents: 10, distanceKm: 2.1 },
  { id: 3, title: "Garage am Mühlbach", powerKw: 11, pricePerKwhCents: 35, idleFeePerMinuteCents: 5, distanceKm: 3.8 },
  { id: 4, title: "Hofeinfahrt Gärtnerei", powerKw: 22, pricePerKwhCents: 42, idleFeePerMinuteCents: 8, distanceKm: 6.4 },
  { id: 5, title: "Einfahrt Birkenweg", powerKw: 11, pricePerKwhCents: 32, idleFeePerMinuteCents: 3, distanceKm: 8.9 },
  { id: 6, title: "Scheune Oberlindenau", powerKw: 22, pricePerKwhCents: 38, idleFeePerMinuteCents: 6, distanceKm: 14.7 },
];

type DetailFields = { id: number; hostName: string; description: string; availability: unknown[] };

type ListItem = {
  id: number;
  title: string;
  powerKw: number;
  pricePerKwhCents: number;
  idleFeePerMinuteCents: number;
  distanceKm: number;
};

describe("GET /api/wallboxes", () => {
  it("around the Marktplatz", async () => {
    const app = startApp();
    const byDefault = await app.get(AROUND_THE_MARKTPLATZ);
    expect(byDefault.status).toBe(200);
    expect(idsOf(byDefault.body), "default radius 10 km").toEqual([1, 2, 3, 4, 5]);
    expect(idsOf((await app.get(`${AROUND_THE_MARKTPLATZ}&radiusKm=5`)).body), "5 km").toEqual([1, 2, 3]);
    const all = await app.get(`${AROUND_THE_MARKTPLATZ}&radiusKm=20`);
    expect(idsOf(all.body), "20 km, by distance").toEqual([1, 2, 3, 4, 5, 6]);
    expect(all.body[0]).toEqual({
      id: 1,
      title: "Wallbox am Marktplatz",
      address: "Marktgasse 3, Lindenau",
      powerKw: 11,
      plug: "type2",
      pricePerKwhCents: 39,
      idleFeePerMinuteCents: 5,
      distanceKm: expect.closeTo(0.30027, 5),
      hostName: "Anna Becker",
      description: "Die Wallbox hängt im Hof hinter der Bäckerei. Einfahrt über die Marktgasse, bitte im Schritttempo.",
      availability: [
        { weekday: 1, start: "08:00", end: "18:00" },
        { weekday: 2, start: "08:00", end: "18:00" },
        { weekday: 3, start: "08:00", end: "18:00" },
        { weekday: 4, start: "08:00", end: "18:00" },
        { weekday: 5, start: "08:00", end: "18:00" },
        { weekday: 6, start: "10:00", end: "14:00" },
      ],
    });
    expect(
      all.body.map(({ id, title, powerKw, pricePerKwhCents, idleFeePerMinuteCents, distanceKm }: ListItem) => ({
        id,
        title,
        powerKw,
        pricePerKwhCents,
        idleFeePerMinuteCents,
        distanceKm: Math.round(distanceKm * 10) / 10,
      })),
    ).toEqual(sampleWallboxes);
    for (const item of all.body as DetailFields[]) {
      const detail = (await app.get(`/api/wallboxes/${item.id}`)).body as DetailFields;
      expect(
        { hostName: item.hostName, description: item.description, availability: item.availability },
        `wallbox ${item.id}: as in GET /api/wallboxes/:id`,
      ).toEqual({ hostName: detail.hostName, description: detail.description, availability: detail.availability });
    }
    app.db.prepare("DELETE FROM availability WHERE wallbox_id = ?").run(6);
    const withoutWindows = await app.get(`${AROUND_THE_MARKTPLATZ}&radiusKm=20`);
    expect(idsOf(withoutWindows.body), "order and ids stay").toEqual([1, 2, 3, 4, 5, 6]);
    expect(withoutWindows.body[5].availability, "[] without windows").toEqual([]);
  });

  it("nothing in range", async () => {
    const res = await startApp().get("/api/wallboxes?lat=0&lng=0");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it.each([
    { edge: "lat missing", query: "lng=10.2" },
    { edge: "lng missing", query: "lat=51.1" },
    { edge: "lat 91", query: "lat=91&lng=10.2" },
    { edge: "lat −91", query: "lat=-91&lng=10.2" },
    { edge: "lng 181", query: "lat=51.1&lng=181" },
    { edge: "radiusKm 0", query: "lat=51.1&lng=10.2&radiusKm=0" },
    { edge: "radiusKm −5", query: "lat=51.1&lng=10.2&radiusKm=-5" },
    { edge: "lat abc", query: "lat=abc&lng=10.2" },
  ])("bad query: $edge", async ({ query }) => {
    expectError(await startApp().get(`/api/wallboxes?${query}`), 400, "invalid_input");
  });
});
