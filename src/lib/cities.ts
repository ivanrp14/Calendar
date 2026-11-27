import type { LatLng } from './geo';

export interface CityLabel extends LatLng {
  name: string;
  /** Importancia: 1 = capital/global, 2 = regional, 3 = local (solo con mucho zoom). */
  rank: 1 | 2 | 3;
}

/**
 * Ciudades etiquetadas en el mapa. Se muestran según el zoom:
 * rank 1 desde lejos, rank 2 al acercarse, rank 3 con mucho zoom.
 */
export const CITIES: CityLabel[] = [
  // España / zona del calendario
  { name: 'Madrid', lat: 40.4168, lng: -3.7038, rank: 1 },
  { name: 'Barcelona', lat: 41.3874, lng: 2.1686, rank: 1 },
  { name: 'Valencia', lat: 39.4699, lng: -0.3763, rank: 2 },
  { name: 'Sevilla', lat: 37.3891, lng: -5.9845, rank: 2 },
  { name: 'Bilbao', lat: 43.263, lng: -2.935, rank: 2 },
  { name: 'Zaragoza', lat: 41.6488, lng: -0.8891, rank: 3 },
  { name: 'Málaga', lat: 36.7213, lng: -4.4214, rank: 3 },
  { name: 'Alicante', lat: 38.3452, lng: -0.481, rank: 3 },
  { name: 'Sabadell', lat: 41.5463, lng: 2.1088, rank: 3 },
  { name: 'Terrassa', lat: 41.563, lng: 2.008, rank: 3 },

  // Italia (viajes)
  { name: 'Roma', lat: 41.9028, lng: 12.4964, rank: 1 },
  { name: 'Milán', lat: 45.4642, lng: 9.19, rank: 1 },
  { name: 'Venecia', lat: 45.4408, lng: 12.3155, rank: 2 },
  { name: 'Verona', lat: 45.4384, lng: 10.9916, rank: 2 },
  { name: 'Florencia', lat: 43.7696, lng: 11.2558, rank: 2 },
  { name: 'Nápoles', lat: 40.8518, lng: 14.2681, rank: 2 },
  { name: 'Turín', lat: 45.0703, lng: 7.6869, rank: 3 },
  { name: 'Bolonia', lat: 44.4949, lng: 11.3426, rank: 3 },
  { name: 'Génova', lat: 44.4056, lng: 8.9463, rank: 3 },
  { name: 'Padua', lat: 45.4064, lng: 11.8768, rank: 3 },

  // Europa
  { name: 'París', lat: 48.8566, lng: 2.3522, rank: 1 },
  { name: 'Londres', lat: 51.5074, lng: -0.1278, rank: 1 },
  { name: 'Berlín', lat: 52.52, lng: 13.405, rank: 1 },
  { name: 'Lisboa', lat: 38.7223, lng: -9.1393, rank: 1 },
  { name: 'Ámsterdam', lat: 52.3676, lng: 4.9041, rank: 1 },
  { name: 'Viena', lat: 48.2082, lng: 16.3738, rank: 2 },
  { name: 'Praga', lat: 50.0755, lng: 14.4378, rank: 2 },
  { name: 'Budapest', lat: 47.4979, lng: 19.0402, rank: 2 },
  { name: 'Atenas', lat: 37.9838, lng: 23.7275, rank: 2 },
  { name: 'Estocolmo', lat: 59.3293, lng: 18.0686, rank: 2 },
  { name: 'Oslo', lat: 59.9139, lng: 10.7522, rank: 3 },
  { name: 'Copenhague', lat: 55.6761, lng: 12.5683, rank: 3 },
  { name: 'Dublín', lat: 53.3498, lng: -6.2603, rank: 2 },
  { name: 'Bruselas', lat: 50.8503, lng: 4.3517, rank: 2 },
  { name: 'Zúrich', lat: 47.3769, lng: 8.5417, rank: 3 },
  { name: 'Ginebra', lat: 46.2044, lng: 6.1432, rank: 3 },
  { name: 'Marsella', lat: 43.2965, lng: 5.3698, rank: 3 },
  { name: 'Lyon', lat: 45.764, lng: 4.8357, rank: 3 },
  { name: 'Niza', lat: 43.7102, lng: 7.262, rank: 3 },
  { name: 'Múnich', lat: 48.1351, lng: 11.582, rank: 2 },
  { name: 'Hamburgo', lat: 53.5511, lng: 9.9937, rank: 3 },
  { name: 'Fráncfort', lat: 50.1109, lng: 8.6821, rank: 3 },
  { name: 'Varsovia', lat: 52.2297, lng: 21.0122, rank: 2 },
  { name: 'Cracovia', lat: 50.0647, lng: 19.945, rank: 3 },
  { name: 'Bucarest', lat: 44.4268, lng: 26.1025, rank: 2 },
  { name: 'Sofía', lat: 42.6977, lng: 23.3219, rank: 3 },
  { name: 'Belgrado', lat: 44.7866, lng: 20.4489, rank: 3 },
  { name: 'Zagreb', lat: 45.815, lng: 15.9819, rank: 2 },
  { name: 'Liubliana', lat: 46.0569, lng: 14.5058, rank: 2 },
  { name: 'Split', lat: 43.5081, lng: 16.4402, rank: 3 },
  { name: 'Dubrovnik', lat: 42.6507, lng: 18.0944, rank: 3 },
  { name: 'Estambul', lat: 41.0082, lng: 28.9784, rank: 1 },
  { name: 'Moscú', lat: 55.7558, lng: 37.6173, rank: 1 },
  { name: 'San Petersburgo', lat: 59.9311, lng: 30.3609, rank: 2 },
  { name: 'Kiev', lat: 50.4501, lng: 30.5234, rank: 2 },
  { name: 'Helsinki', lat: 60.1699, lng: 24.9384, rank: 3 },
  { name: 'Edimburgo', lat: 55.9533, lng: -3.1883, rank: 3 },
  { name: 'Manchester', lat: 53.4808, lng: -2.2426, rank: 3 },
  { name: 'Oporto', lat: 41.1579, lng: -8.6291, rank: 3 },
  { name: 'Marrakech', lat: 31.6295, lng: -7.9811, rank: 3 },
  { name: 'Casablanca', lat: 33.5731, lng: -7.5898, rank: 3 },

  // Japón (boda)
  { name: 'Tokio', lat: 35.6762, lng: 139.6503, rank: 1 },
  { name: 'Osaka', lat: 34.6937, lng: 135.5023, rank: 2 },
  { name: 'Kioto', lat: 35.0116, lng: 135.7681, rank: 2 },
  { name: 'Nara', lat: 34.6851, lng: 135.8048, rank: 2 },
  { name: 'Yokohama', lat: 35.4437, lng: 139.638, rank: 3 },
  { name: 'Hiroshima', lat: 34.3853, lng: 132.4553, rank: 3 },
  { name: 'Sapporo', lat: 43.0618, lng: 141.3545, rank: 3 },
  { name: 'Fukuoka', lat: 33.5904, lng: 130.4017, rank: 3 },

  // Resto del mundo (orientación)
  { name: 'Nueva York', lat: 40.7128, lng: -74.006, rank: 1 },
  { name: 'Los Ángeles', lat: 34.0522, lng: -118.2437, rank: 1 },
  { name: 'Chicago', lat: 41.8781, lng: -87.6298, rank: 2 },
  { name: 'México DF', lat: 19.4326, lng: -99.1332, rank: 1 },
  { name: 'São Paulo', lat: -23.5505, lng: -46.6333, rank: 1 },
  { name: 'Buenos Aires', lat: -34.6037, lng: -58.3816, rank: 1 },
  { name: 'Río', lat: -22.9068, lng: -43.1729, rank: 2 },
  { name: 'Lima', lat: -12.0464, lng: -77.0428, rank: 2 },
  { name: 'Santiago', lat: -33.4489, lng: -70.6693, rank: 2 },
  { name: 'Bogotá', lat: 4.711, lng: -74.0721, rank: 2 },
  { name: 'Toronto', lat: 43.6532, lng: -79.3832, rank: 2 },
  { name: 'Vancouver', lat: 49.2827, lng: -123.1207, rank: 3 },
  { name: 'El Cairo', lat: 30.0444, lng: 31.2357, rank: 1 },
  { name: 'Ciudad del Cabo', lat: -33.9249, lng: 18.4241, rank: 2 },
  { name: 'Lagos', lat: 6.5244, lng: 3.3792, rank: 2 },
  { name: 'Nairobi', lat: -1.2921, lng: 36.8219, rank: 2 },
  { name: 'Dubái', lat: 25.2048, lng: 55.2708, rank: 1 },
  { name: 'Delhi', lat: 28.7041, lng: 77.1025, rank: 1 },
  { name: 'Bombay', lat: 19.076, lng: 72.8777, rank: 1 },
  { name: 'Pekín', lat: 39.9042, lng: 116.4074, rank: 1 },
  { name: 'Shanghái', lat: 31.2304, lng: 121.4737, rank: 1 },
  { name: 'Hong Kong', lat: 22.3193, lng: 114.1694, rank: 1 },
  { name: 'Singapur', lat: 1.3521, lng: 103.8198, rank: 1 },
  { name: 'Bangkok', lat: 13.7563, lng: 100.5018, rank: 1 },
  { name: 'Seúl', lat: 37.5665, lng: 126.978, rank: 1 },
  { name: 'Sídney', lat: -33.8688, lng: 151.2093, rank: 1 },
  { name: 'Melbourne', lat: -37.8136, lng: 144.9631, rank: 2 },
  { name: 'Auckland', lat: -36.8485, lng: 174.7633, rank: 2 },
];

/** Qué rango de ciudades se muestra según el zoom del mapa. */
export function visibleCityRank(zoom: number): 1 | 2 | 3 {
  if (zoom >= 18) return 3;
  if (zoom >= 6) return 2;
  return 1;
}
