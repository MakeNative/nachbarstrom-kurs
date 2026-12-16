const EARTH_RADIUS_KM = 6371;

export type Point = { lat: number; lng: number };

function radians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function distanceKm(a: Point, b: Point): number {
  const haversine =
    Math.sin(radians(b.lat - a.lat) / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(radians(b.lng - a.lng) / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(haversine)));
}

export function withinRadius<T extends Point & { id: number }>(
  origin: Point,
  places: T[],
  radiusKm: number,
): (T & { distanceKm: number })[] {
  return places
    .map((place) => ({ ...place, distanceKm: distanceKm(origin, place) }))
    .filter((place) => place.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm || a.id - b.id);
}
