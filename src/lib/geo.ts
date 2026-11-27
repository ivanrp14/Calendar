import type { MapPuzzle, MapTarget } from '../types';

/** Convierte grados, minutos y segundos (como los da Google Maps) a grados decimales. */
export function dms(deg: number, min: number, sec: number, hemisphere: 'N' | 'S' | 'E' | 'W'): number {
  const value = deg + min / 60 + sec / 3600;
  return hemisphere === 'S' || hemisphere === 'W' ? -value : value;
}

export interface LatLng {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_KM = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatCoords({ lat, lng }: LatLng): string {
  return `${Math.abs(lat).toFixed(3)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(3)}°${lng >= 0 ? 'E' : 'W'}`;
}

export function formatDistance(km: number): string {
  if (km < 10) return `${km.toFixed(1)} km`;
  if (km < 100) return `${Math.round(km)} km`;
  return `${Math.round(km / 10) * 10} km`;
}

// ---- Proyección Mercator sobre un lienzo de 1000 unidades de ancho ----
export const WORLD_W = 1000;
const MAX_LAT = 84;
const R = WORLD_W / (2 * Math.PI);
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + rad(lat) / 2));
const Y0 = R * merc(MAX_LAT);
export const WORLD_H = 2 * Y0;

export function project({ lat, lng }: LatLng): { x: number; y: number } {
  const clamped = Math.max(-MAX_LAT, Math.min(MAX_LAT, lat));
  return { x: ((lng + 180) / 360) * WORLD_W, y: Y0 - R * merc(clamped) };
}

export function unproject(x: number, y: number): LatLng {
  const lng = Math.max(-180, Math.min(180, (x / WORLD_W) * 360 - 180));
  const lat = ((2 * Math.atan(Math.exp((Y0 - y) / R)) - Math.PI / 2) * 180) / Math.PI;
  return { lat: Math.max(-MAX_LAT, Math.min(MAX_LAT, lat)), lng };
}

export interface MapResult {
  ok: boolean;
  distanceKm: number;
}

export function checkMapTarget(target: MapTarget, guess: LatLng): MapResult {
  const distanceKm = haversineKm(target, guess);
  return { ok: distanceKm <= target.radiusKm, distanceKm };
}

/** Resultado de cada pregunta ya marcada. */
export function checkMap(puzzle: MapPuzzle, guesses: Record<string, LatLng>): Record<string, MapResult> {
  const results: Record<string, MapResult> = {};
  for (const target of puzzle.targets) {
    const guess = guesses[target.id];
    if (guess) results[target.id] = checkMapTarget(target, guess);
  }
  return results;
}
