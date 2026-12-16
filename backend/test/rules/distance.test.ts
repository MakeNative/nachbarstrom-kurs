import { describe, expect, it } from "vitest";
import { distanceKm, withinRadius } from "../../src/rules/distance.js";

const MARKTPLATZ = { lat: 51.1, lng: 10.2 };

describe("Rule 7 — distance and search", () => {
  it("distance: the same point → 0", () => {
    expect(distanceKm(MARKTPLATZ, MARKTPLATZ)).toBe(0);
  });

  it("distance: 51°N to 52°N at 10°E → 111.1949 km", () => {
    expect(distanceKm({ lat: 51, lng: 10 }, { lat: 52, lng: 10 })).toBeCloseTo(111.1949, 4);
  });

  it("search: a place exactly at the radius is kept, one just beyond is dropped", () => {
    const atTheEdge = { id: 5, lat: 51.15, lng: 10.2 };
    const justBeyond = { id: 6, lat: 51.1501, lng: 10.2 };
    const radiusKm = distanceKm(MARKTPLATZ, atTheEdge);
    expect(withinRadius(MARKTPLATZ, [justBeyond, atTheEdge], radiusKm).map((place) => place.id)).toEqual([5]);
  });

  it("search: sorted by exact distance, equal distances in id order, whatever the input order", () => {
    const at3_036km = { id: 7, lat: 51.1273, lng: 10.2 };
    const at3_013km = { id: 8, lat: 51.1271, lng: 10.2 };
    const sameSpotB = { id: 5, lat: 51.15, lng: 10.2 };
    const sameSpotA = { id: 4, lat: 51.15, lng: 10.2 };
    const result = withinRadius(MARKTPLATZ, [at3_036km, sameSpotB, at3_013km, sameSpotA], 20);
    expect(result.map((place) => place.id), "3.013 km before 3.036 km, though both show as 3,0 km").toEqual([8, 7, 4, 5]);
    expect(result.map((place) => place.distanceKm)).toEqual(
      [at3_013km, at3_036km, sameSpotA, sameSpotB].map((place) => distanceKm(MARKTPLATZ, place)),
    );
  });
});
