export type LatLng = { lat: number; lng: number };

/**
 * Calculate the great-circle distance between two points in kilometers.
 */
export const haversineDistance = (a: LatLng, b: LatLng): number => {
  const R = 6371; // Earth radius in km
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

/**
 * Find the nearest item from a list within an optional max distance (km).
 */
export const findNearest = <T extends LatLng>(
  point: LatLng,
  list: T[],
  maxKm = Infinity
): T | null => {
  let best: T | null = null;
  let bestDist = Infinity;
  for (const item of list) {
    const d = haversineDistance(point, item);
    if (d < bestDist && d <= maxKm) {
      bestDist = d;
      best = item;
    }
  }
  return best;
};
