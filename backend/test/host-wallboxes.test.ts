import { describe, expect, it } from "vitest";
import { block1, blocksOfWallbox, expectError, startApp } from "./helpers.js";

describe("GET /api/hosts/:id/wallboxes", () => {
  it("a host's wallboxes with current blocks", async () => {
    const app = startApp();
    const anna = await app.get("/api/hosts/1/wallboxes");
    expect(anna.status).toBe(200);
    expect(anna.body).toEqual([
      { id: 1, title: "Wallbox am Marktplatz", address: "Marktgasse 3, Lindenau", pricePerKwhCents: 39, blocks: [block1] },
      { id: 2, title: "Carport Lindenstraße", address: "Lindenstraße 12, Lindenau", pricePerKwhCents: 45, blocks: [] },
    ]);
    expect((await app.get("/api/hosts/2/wallboxes")).body).toEqual([
      { id: 3, title: "Garage am Mühlbach", address: "Am Mühlbach 7, Lindenau", pricePerKwhCents: 35, blocks: [] },
      {
        id: 4,
        title: "Hofeinfahrt Gärtnerei",
        address: "Gärtnerweg 2, Lindenau-Weiden",
        pricePerKwhCents: 42,
        blocks: [{ id: 2, wallboxId: 4, start: "2027-01-13T05:00:00.000Z", end: "2027-01-13T09:00:00.000Z" }], // Mi 06:00–10:00
      },
    ]);
    expect((await app.get("/api/hosts/3/wallboxes")).body).toEqual([
      { id: 5, title: "Einfahrt Birkenweg", address: "Birkenweg 18, Lindenau-Au", pricePerKwhCents: 32, blocks: [] },
      {
        id: 6,
        title: "Scheune Oberlindenau",
        address: "Dorfstraße 5, Oberlindenau",
        pricePerKwhCents: 38,
        blocks: [{ id: 3, wallboxId: 6, start: "2027-01-17T08:00:00.000Z", end: "2027-01-17T17:00:00.000Z" }], // So 09:00–18:00
      },
    ]);
    const earlier = await app.post("/api/wallboxes/1/blocks", {
      start: "2027-01-05T10:00:00.000Z", // Di 05.01. 11:00
      end: "2027-01-05T11:00:00.000Z", // Di 05.01. 12:00
    });
    expect(earlier.status).toBe(201);
    expect(await blocksOfWallbox(app, 1, 1), "sorted by start").toEqual([earlier.body, block1]);
    app.setNow("2027-01-11T15:00:00.000Z"); // Mo 16:00, the end of block 1
    expect(await blocksOfWallbox(app, 1, 1), "only blocks that end after now").toEqual([]);
  });

  it.each([
    { edge: "unknown id 99", path: "/api/hosts/99/wallboxes" },
    { edge: "driver 4", path: "/api/hosts/4/wallboxes" },
    { edge: "malformed id abc", path: "/api/hosts/abc/wallboxes" },
  ])("unknown ids and drivers: $edge", async ({ path }) => {
    expectError(await startApp().get(path), 404, "not_found");
  });
});
