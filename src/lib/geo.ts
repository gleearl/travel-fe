/* Distances on the ground, for "what's near me".

   Haversine is plenty: at the scale of a city the error against the true
   ellipsoid is well under a metre, and nobody walks a great circle anyway. */

export type Point = { lat: number; lng: number };

/** How far counts as "near" — a comfortable walk, or a short ride. */
export const NEARBY_KM = 2;

const EARTH_KM = 6371;
const rad = (deg: number) => (deg * Math.PI) / 180;

export function distanceKm(a: Point, b: Point): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** "80 m", "450 m", "1.2 km", "14 km" — rounded the way you'd say it. */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.max(10, Math.round((km * 1000) / 10) * 10)} m`;
  if (km < 10) return `${km.toFixed(1).replace(/\.0$/, "")} km`;
  return `${Math.round(km)} km`;
}

/**
 * Places closest to `here`, nearest first. Those within `radiusKm` when there
 * are any (`within: true`); otherwise just the nearest few, so the answer to
 * "what's near me?" is never an empty box.
 */
export function nearest<T extends Point>(
  places: T[],
  here: Point,
  { radiusKm = NEARBY_KM, limit = 5, fallback = 3 } = {},
): { within: boolean; items: { place: T; km: number }[] } {
  const ranked = places
    .map((place) => ({ place, km: distanceKm(here, place) }))
    .sort((a, b) => a.km - b.km);
  const close = ranked.filter((item) => item.km <= radiusKm);
  return close.length > 0
    ? { within: true, items: close.slice(0, limit) }
    : { within: false, items: ranked.slice(0, fallback) };
}
