import { MAP } from '../content/worldMap';

const EARTH_KM = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

/** Great-circle distance in km (haversine). */
export function greatCircleKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Equirectangular map units: linear in latitude and longitude. */
export function toMap(lat: number, lon: number): { x: number; y: number } {
  return { x: (lon + 180) * MAP.perDegree, y: (MAP.top - lat) * MAP.perDegree };
}

export function fromMap(x: number, y: number): { lat: number; lon: number } {
  return { lat: MAP.top - y / MAP.perDegree, lon: x / MAP.perDegree - 180 };
}
