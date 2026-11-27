export const VENICE_START = 12;
export const VENICE_END = 3;
export const VENICE_LIMIT = 14;
export const VENICE_WIDTH = 800;
export const VENICE_HEIGHT = 660;

export const VENICE_DOCKS = [
  { x: 74, y: 90, name: 'Campo del Vento' },
  { x: 287, y: 105, name: 'Ponte della Luna' },
  { x: 500, y: 73, name: 'Canal de los Faroles' },
  { x: 724, y: 106, name: 'Muelle de llegada' },
  { x: 100, y: 247, name: 'Riva del Sol' },
  { x: 270, y: 260, name: 'La librería' },
  { x: 505, y: 225, name: 'Ponte delle Rose' },
  { x: 704, y: 269, name: 'Mercado' },
  { x: 70, y: 421, name: 'Las casas de colores' },
  { x: 286, y: 395, name: 'Campo del Olivo' },
  { x: 517, y: 443, name: 'San Marcos' },
  { x: 740, y: 404, name: 'Gran Canal' },
  { x: 109, y: 571, name: 'Embarcadero de salida' },
  { x: 278, y: 585, name: 'Canal de los Remeros' },
  { x: 500, y: 570, name: 'La heladería' },
  { x: 714, y: 582, name: 'Ponte del Mare' },
] as const;

const channelPairs = [
  [0, 1], [0, 4], [1, 2], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5],
  [4, 8], [5, 6], [5, 9], [6, 7], [6, 10], [7, 11], [8, 9], [8, 12],
  [9, 10], [9, 13], [10, 11], [10, 14], [11, 15], [12, 13], [13, 14], [14, 15],
] as const;

export const VENICE_CHANNELS = channelPairs.map(([from, to], index) => ({
  from, to, blocked: [1, 16, 20].includes(index),
  flow: index === 0 ? -1 : [11, 19].includes(index) ? 1 : 0,
}));

function channelBetween(from: number, to: number) {
  return VENICE_CHANNELS.findIndex((edge) => (edge.from === from && edge.to === to) || (edge.from === to && edge.to === from));
}

export function veniceUsed(route: readonly number[]) {
  return new Set(route.slice(1).map((node, index) => channelBetween(route[index]!, node)));
}

export type VeniceMove = 'ok' | 'distant' | 'blocked' | 'current' | 'used' | 'limit' | 'missing';

export function checkVeniceMove(route: readonly number[], to: number, photos: readonly number[], used = veniceUsed(route)): VeniceMove {
  const from = route[route.length - 1]!;
  const index = channelBetween(from, to);
  if (index < 0) return 'distant';
  const edge = VENICE_CHANNELS[index]!;
  if (edge.blocked) return 'blocked';
  if ((edge.flow === 1 && from !== edge.from) || (edge.flow === -1 && from !== edge.to)) return 'current';
  if (used.has(index)) return 'used';
  if (route.length - 1 >= VENICE_LIMIT) return 'limit';
  if (to === VENICE_END && !photos.every((photo) => route.includes(photo))) return 'missing';
  return 'ok';
}
