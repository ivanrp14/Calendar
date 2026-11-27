/**
 * Genera src/data/cities.ts con las ciudades que se rotulan en el mapa del puzle de tipo `map`.
 *
 *   npm i --no-save all-the-cities   (datos de GeoNames, CC BY 4.0; no se añade al package.json)
 *   node scripts/build-cities.mjs
 *
 * El resultado se guarda en el repositorio: la web no depende de ningún servicio externo.
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const cities = require('all-the-cities');

/** Nombres en español para las ciudades más conocidas (GeoNames usa exónimos en inglés). */
const ES_NAMES = {
  Venice: 'Venecia', Rome: 'Roma', Florence: 'Florencia', Milan: 'Milán', Naples: 'Nápoles', Turin: 'Turín',
  Genoa: 'Génova', Padua: 'Padua', Mantua: 'Mantua', Lisbon: 'Lisboa', Seville: 'Sevilla', Vienna: 'Viena',
  Prague: 'Praga', Munich: 'Múnich', Cologne: 'Colonia', Brussels: 'Bruselas', Copenhagen: 'Copenhague',
  Athens: 'Atenas', Warsaw: 'Varsovia', Moscow: 'Moscú', 'Saint Petersburg': 'San Petersburgo', Geneva: 'Ginebra',
  Zurich: 'Zúrich', Cairo: 'El Cairo', Tokyo: 'Tokio', Kyoto: 'Kioto', Beijing: 'Pekín', 'New York City': 'Nueva York',
  London: 'Londres', Marseille: 'Marsella', Bucharest: 'Bucarest', Belgrade: 'Belgrado', Istanbul: 'Estambul',
  Havana: 'La Habana', 'Mexico City': 'Ciudad de México', 'Rio de Janeiro': 'Río de Janeiro', 'São Paulo': 'São Paulo',
  Singapore: 'Singapur', Jerusalem: 'Jerusalén', Algiers: 'Argel', Tunis: 'Túnez', Bologna: 'Bolonia', Syracuse: 'Siracusa',
  Pisa: 'Pisa', Trieste: 'Trieste', Palermo: 'Palermo', Catania: 'Catania', Bari: 'Bari', Cagliari: 'Cagliari',
  Zaragoza: 'Zaragoza', Valencia: 'Valencia', Majorca: 'Mallorca', 'Palma de Mallorca': 'Palma de Mallorca',
  Mainz: 'Maguncia', Nuremberg: 'Núremberg', Dresden: 'Dresde', Hanover: 'Hannover', Edinburgh: 'Edimburgo',
  Gothenburg: 'Gotemburgo', Antwerp: 'Amberes', 'The Hague': 'La Haya', Luxembourg: 'Luxemburgo', Basel: 'Basilea',
  Bern: 'Berna', Lucerne: 'Lucerna', Kiev: 'Kiev', Kyiv: 'Kiev', Nice: 'Niza', Lyon: 'Lyon', Turku: 'Turku',
  Thessaloniki: 'Salónica', Salzburg: 'Salzburgo', Cordoba: 'Córdoba', Cadiz: 'Cádiz', Malaga: 'Málaga', Almeria: 'Almería',
  Gerona: 'Girona', Lerida: 'Lleida', Tarragona: 'Tarragona', 'Osaka': 'Osaka', Nara: 'Nara', Hiroshima: 'Hiroshima',
  Sapporo: 'Sapporo', Nagoya: 'Nagoya', Fukuoka: 'Fukuoka', Kobe: 'Kobe', Yokohama: 'Yokohama',
};

const inBox = (c, [minLat, maxLat, minLng, maxLng]) => {
  const [lng, lat] = c.loc.coordinates;
  return lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
};
const EUROPE = [34, 72, -12, 35];
const CATALONIA = [40.5, 42.9, 0.1, 3.4];

const keep = (c) => {
  const pop = c.population;
  if (pop >= 400_000) return true;
  if (['ES', 'IT'].includes(c.country) && pop >= 20_000) return true;
  if (['HR', 'SI'].includes(c.country) && pop >= 3_000) return true;
  if (['PT', 'FR', 'AT', 'CH'].includes(c.country) && pop >= 50_000) return true;
  if (c.country === 'JP' && pop >= 150_000) return true;
  if (inBox(c, EUROPE) && pop >= 80_000) return true;
  if (inBox(c, CATALONIA) && pop >= 3_000) return true;
  return false;
};

const round = (n) => Math.round(n * 1000) / 1000;
const rows = cities
  .filter(keep)
  .sort((a, b) => b.population - a.population)
  .map((c) => c.country === 'JP' ? { ...c, name: c.name.replace(/-shi$/, '') } : c)
  .map((c) => [ES_NAMES[c.name] ?? c.name, round(c.loc.coordinates[1]), round(c.loc.coordinates[0]), c.population]);

const body = rows.map((r) => `  ${JSON.stringify(r)},`).join('\n');
writeFileSync(
  new URL('../src/data/cities.ts', import.meta.url),
  `// Archivo generado por scripts/build-cities.mjs. No editar a mano.
// Datos: GeoNames (https://www.geonames.org), licencia CC BY 4.0.

/** [nombre, latitud, longitud, población], de mayor a menor población. */
export type City = readonly [name: string, lat: number, lng: number, population: number];

export const CITIES: readonly City[] = [
${body}
];
`,
);
console.log(`${rows.length} ciudades`);
