import type { GeometryCollection, Topology } from 'topojson-specification';
import { feature } from 'topojson-client';
import coarseJson from 'world-atlas/countries-110m.json';
import detailedJson from 'world-atlas/countries-50m.json';
import { CITIES as geonames } from '../data/cities';
import { CITIES as localCities } from './cities';
import { project } from './geo';
import { normalizeText } from './text';

type Ring = number[][];

export interface MapCity {
  name: string;
  x: number;
  y: number;
  population: number;
}

export interface MapCountry {
  name: string;
  d: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Centro del rótulo. */
  lx: number;
  ly: number;
  /** Ancho aproximado del país en unidades del mapa (para saber si cabe el nombre). */
  labelWidth: number;
  always?: boolean;
}

export interface WorldMapData {
  coarse: MapCountry[];
  detailed: MapCountry[];
  /** Ciudades ordenadas de mayor a menor población. */
  cities: MapCity[];
}

const NAME_ES: Record<string, string> = {
  Spain: 'España',
  France: 'Francia',
  Italy: 'Italia',
  Portugal: 'Portugal',
  Germany: 'Alemania',
  'United Kingdom': 'Reino Unido',
  Ireland: 'Irlanda',
  Belgium: 'Bélgica',
  Netherlands: 'Países Bajos',
  Switzerland: 'Suiza',
  Austria: 'Austria',
  Poland: 'Polonia',
  'Czechia': 'Chequia',
  'Czech Republic': 'Chequia',
  Slovakia: 'Eslovaquia',
  Hungary: 'Hungría',
  Romania: 'Rumanía',
  Bulgaria: 'Bulgaria',
  Greece: 'Grecia',
  Croatia: 'Croacia',
  Slovenia: 'Eslovenia',
  Serbia: 'Serbia',
  'Bosnia and Herz.': 'Bosnia',
  Montenegro: 'Montenegro',
  Albania: 'Albania',
  'North Macedonia': 'Macedonia del Norte',
  Kosovo: 'Kosovo',
  Ukraine: 'Ucrania',
  Belarus: 'Bielorrusia',
  Russia: 'Rusia',
  Turkey: 'Turquía',
  Morocco: 'Marruecos',
  Algeria: 'Argelia',
  Tunisia: 'Túnez',
  Egypt: 'Egipto',
  Japan: 'Japón',
  China: 'China',
  'South Korea': 'Corea del Sur',
  'North Korea': 'Corea del Norte',
  India: 'India',
  Thailand: 'Tailandia',
  Vietnam: 'Vietnam',
  Indonesia: 'Indonesia',
  Malaysia: 'Malasia',
  Philippines: 'Filipinas',
  Australia: 'Australia',
  'New Zealand': 'Nueva Zelanda',
  Canada: 'Canadá',
  'United States of America': 'EE. UU.',
  Mexico: 'México',
  Brazil: 'Brasil',
  Argentina: 'Argentina',
  Chile: 'Chile',
  Peru: 'Perú',
  Colombia: 'Colombia',
  Venezuela: 'Venezuela',
  Ecuador: 'Ecuador',
  Bolivia: 'Bolivia',
  Paraguay: 'Paraguay',
  Uruguay: 'Uruguay',
  'South Africa': 'Sudáfrica',
  Nigeria: 'Nigeria',
  Kenya: 'Kenia',
  Ethiopia: 'Etiopía',
  'Saudi Arabia': 'Arabia Saudí',
  'United Arab Emirates': 'EAU',
  Iran: 'Irán',
  Iraq: 'Irak',
  Israel: 'Israel',
  Sweden: 'Suecia',
  Norway: 'Noruega',
  Finland: 'Finlandia',
  Denmark: 'Dinamarca',
  Iceland: 'Islandia',
  Estonia: 'Estonia',
  Latvia: 'Letonia',
  Lithuania: 'Lituania',
  Georgia: 'Georgia',
  Armenia: 'Armenia',
  Azerbaijan: 'Azerbaiyán',
  Kazakhstan: 'Kazajistán',
  Mongolia: 'Mongolia',
  Pakistan: 'Pakistán',
  Bangladesh: 'Bangladés',
  'Sri Lanka': 'Sri Lanka',
  Nepal: 'Nepal',
  Myanmar: 'Myanmar',
  Cambodia: 'Camboya',
  Laos: 'Laos',
  Taiwan: 'Taiwán',
  Cuba: 'Cuba',
  'Dominican Rep.': 'Rep. Dominicana',
  'Puerto Rico': 'Puerto Rico',
  Guatemala: 'Guatemala',
  Honduras: 'Honduras',
  'El Salvador': 'El Salvador',
  Nicaragua: 'Nicaragua',
  'Costa Rica': 'Costa Rica',
  Panama: 'Panamá',
  'Dem. Rep. Congo': 'R. D. del Congo',
  Congo: 'Congo',
  Angola: 'Angola',
  Mozambique: 'Mozambique',
  Tanzania: 'Tanzania',
  Uganda: 'Uganda',
  Ghana: 'Ghana',
  'Ivory Coast': "Costa de Marfil",
  Senegal: 'Senegal',
  Cameroon: 'Camerún',
  Sudan: 'Sudán',
  'South Sudan': 'Sudán del Sur',
  Libya: 'Libia',
  Chad: 'Chad',
  Niger: 'Níger',
  Mali: 'Malí',
  Mauritania: 'Mauritania',
  Namibia: 'Namibia',
  Botswana: 'Botsuana',
  Zimbabwe: 'Zimbabue',
  Zambia: 'Zambia',
  Madagascar: 'Madagascar',
  'New Caledonia': 'Nueva Caledonia',
  Greenland: 'Groenlandia',
  'Falkland Is.': 'Malvinas',
  Antarctica: 'Antártida',
};

const pathFrom = (points: [number, number][], lngShift: number): string =>
  points
    .map(([lng, lat], i) => {
      const { x, y } = project({ lat, lng: lng + lngShift });
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join('') + 'Z';

const ringToPath = (ring: Ring): { d: string; points: [number, number][] } => {
  const points: [number, number][] = [];
  let prev = ring[0]?.[0] ?? 0;
  for (const [rawLng, lat] of ring) {
    let lng = rawLng as number;
    while (lng - prev > 180) lng -= 360;
    while (prev - lng > 180) lng += 360;
    points.push([lng, lat as number]);
    prev = lng;
  }
  const lngs = points.map(([lng]) => lng);
  let d = pathFrom(points, 0);
  if (Math.min(...lngs) < -180) d += pathFrom(points, 360);
  if (Math.max(...lngs) > 180) d += pathFrom(points, -360);
  return { d, points };
};

const geometryToCountry = (name: string, geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon): MapCountry | null => {
  const rings: Ring[] =
    geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flatMap((poly) => poly);

  let d = '';
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let bestArea = 0;
  let labelX = 0;
  let labelY = 0;

  for (const ring of rings) {
    const { d: part, points } = ringToPath(ring);
    d += part;
    let area = 0;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < points.length; i++) {
      const [lng, lat] = points[i] as [number, number];
      const { x, y } = project({ lat, lng });
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      const [lng2, lat2] = points[(i + 1) % points.length] as [number, number];
      const p2 = project({ lat: lat2, lng: lng2 });
      const cross = x * p2.y - p2.x * y;
      area += cross;
      cx += (x + p2.x) * cross;
      cy += (y + p2.y) * cross;
    }
    area = Math.abs(area) / 2;
    if (area > bestArea && area > 0) {
      bestArea = area;
      labelX = cx / (6 * area);
      labelY = cy / (6 * area);
    }
  }

  if (!Number.isFinite(minX) || !d) return null;
  return {
    name: NAME_ES[name] ?? name,
    d,
    x0: minX,
    y0: minY,
    x1: maxX,
    y1: maxY,
    lx: Number.isFinite(labelX) ? labelX : (minX + maxX) / 2,
    ly: Number.isFinite(labelY) ? labelY : (minY + maxY) / 2,
    labelWidth: Math.max(8, (maxX - minX) * 0.7),
    always: name === 'Russia' || name === 'United States of America' || name === 'Canada' || name === 'China',
  };
};

const buildCountries = (topologyJson: unknown): MapCountry[] => {
  const topology = topologyJson as Topology;
  const collection = feature(topology, topology.objects.countries as GeometryCollection);
  const out: MapCountry[] = [];
  for (const f of collection.features) {
    const rawName = (f.properties as { name?: string } | null)?.name;
    if (!rawName || rawName === 'Antarctica') continue;
    const g = f.geometry;
    if (g.type !== 'Polygon' && g.type !== 'MultiPolygon') continue;
    const country = geometryToCountry(rawName, g);
    if (country) out.push(country);
  }
  return out;
};

const RANK_POP: Record<1 | 2 | 3, number> = { 1: 5_000_000, 2: 400_000, 3: 80_000 };

/**
 * Construye el mapa (países 110m + 50m y ciudades). Se llama bajo demanda al abrir el puzle.
 */
export function buildWorldMap(): WorldMapData {
  const preferred = localCities.map((city) => ({
    name: city.name,
    ...project(city),
    population: RANK_POP[city.rank],
  }));
  const preferredByName = new Map(preferred.map((city) => [normalizeText(city.name), city]));
  const cities = [
    ...preferred,
    ...geonames.flatMap(([name, lat, lng, population]) => {
      const { x, y } = project({ lat, lng });
      const existing = preferredByName.get(normalizeText(name));
      if (existing && Math.hypot(x - existing.x, y - existing.y) < 0.75) {
        existing.population = Math.max(existing.population, population);
        return [];
      }
      return [{ name, x, y, population }];
    }),
  ].sort((a, b) => b.population - a.population);

  return {
    coarse: buildCountries(coarseJson),
    detailed: buildCountries(detailedJson),
    cities,
  };
}
