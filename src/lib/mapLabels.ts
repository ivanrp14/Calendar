import type { MapCity, MapCountry } from './worldMap';

export interface PlacedCity {
  name: string;
  /** Posición en unidades del mapa. */
  x: number;
  y: number;
  population: number;
}

export interface PlacedCountry {
  name: string;
  x: number;
  y: number;
}

export interface ViewBox {
  /** Esquina superior izquierda, en unidades del mapa. */
  x0: number;
  y0: number;
  /** Dimensiones visibles en unidades del mapa. */
  width: number;
  height: number;
}

interface Box {
  l: number;
  r: number;
  t: number;
  b: number;
}

const overlaps = (a: Box, b: Box) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

const CITY_CHAR = 6.3;
const COUNTRY_CHAR = 7.4;
const MAX_CITIES = 90;

/** Población mínima para rotular una ciudad según el zoom (evita ruido al ver el mundo entero). */
export const minPopulationForZoom = (zoom: number): number =>
  zoom < 3 ? 1_500_000 : zoom < 6 ? 300_000 : zoom < 12 ? 60_000 : zoom < 25 ? 15_000 : 0;

/**
 * Decide qué rótulos se ven: las ciudades más pobladas primero y sin solaparse (en píxeles de
 * pantalla); después los nombres de país que quepan dentro de su territorio.
 */
export function layoutLabels(args: {
  cities: readonly MapCity[]; // ordenadas de mayor a menor población
  countries: readonly MapCountry[];
  view: ViewBox;
  pxWidth: number;
  zoom: number;
  selected?: MapCity | undefined;
}): { cities: PlacedCity[]; countries: PlacedCountry[] } {
  const { cities, countries, view, pxWidth, zoom, selected } = args;
  const px = view.width / pxWidth; // unidades del mapa por píxel
  const pxHeight = view.height / px;
  const x1 = view.x0 + view.width;
  const y1 = view.y0 + view.height;
  const toScreen = (x: number, y: number) => ({ sx: (x - view.x0) / px, sy: (y - view.y0) / px });
  const minPop = minPopulationForZoom(zoom);

  const placed: Box[] = [];
  const outCities: PlacedCity[] = [];
  for (const city of selected ? [selected, ...cities] : cities) {
    if (outCities.length >= MAX_CITIES) break;
    if (city !== selected && city.population < minPop) break; // están ordenadas: el resto es menor
    if (city.x < view.x0 || city.x > x1 || city.y < view.y0 || city.y > y1) continue;
    const { sx, sy } = toScreen(city.x, city.y);
    const width = city.name.length * CITY_CHAR + 4;
    const box: Box = { l: sx - 4, r: sx + 6 + width, t: sy - 8, b: sy + 8 };
    if (box.l < 0 || box.r > pxWidth || box.t < 0 || box.b > pxHeight) continue;
    if (placed.some((p) => overlaps(p, box))) continue;
    placed.push(box);
    outCities.push({ name: city.name, x: city.x, y: city.y, population: city.population });
  }

  const outCountries: PlacedCountry[] = [];
  if (zoom < 60) {
    for (const c of countries) {
      if (c.lx < view.x0 || c.lx > x1 || c.ly < view.y0 || c.ly > y1) continue;
      const width = c.name.length * COUNTRY_CHAR;
      if (c.labelWidth / px < width * 0.9) continue; // no cabe dentro del país
      const { sx, sy } = toScreen(c.lx, c.ly);
      const box: Box = { l: sx - width / 2, r: sx + width / 2, t: sy - 7, b: sy + 7 };
      if (box.l < 0 || box.r > pxWidth || box.t < 0 || box.b > pxHeight) continue;
      if (placed.some((p) => overlaps(p, box))) continue;
      placed.push(box);
      outCountries.push({ name: c.name, x: c.lx, y: c.ly });
    }
  }
  return { cities: outCities, countries: outCountries };
}
