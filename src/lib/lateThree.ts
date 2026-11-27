export const CUP_CAPACITY = [8, 5, 3] as const;
export const START_MILKSHAKE = [8, 0, 0] as const;
export type Milkshake = readonly [number, number, number];

export function pourMilkshake(levels: Milkshake, from: number, to: number): Milkshake {
  if (from === to || !CUP_CAPACITY[from] || !CUP_CAPACITY[to]) return levels;
  const amount = Math.min(levels[from]!, CUP_CAPACITY[to]! - levels[to]!);
  if (amount <= 0) return levels;
  const next = [...levels] as [number, number, number];
  next[from]! -= amount;
  next[to]! += amount;
  return next;
}

export function milkshakeShared(levels: Milkshake) {
  return levels[0] === 4 && levels[1] === 4 && levels[2] === 0;
}

export const CINEMA_ROWS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const CINEMA_COLUMNS = [1, 2, 3, 4, 5, 6, 7, 8];
export const CINEMA_EXIT_ROW = 'E';
const obstructed = new Set(['B6', 'C6', 'C7', 'D6', 'D7', 'E6', 'F7']);

export function cinemaObstructed(seat: string) {
  return obstructed.has(seat);
}

export function cinemaSeatsFit(seats: string[]) {
  if (seats.length !== 2 || seats.some((seat) => !/^[A-F][1-8]$/.test(seat))) return false;
  const [left, right] = [...seats].sort();
  const row = left![0]!;
  const leftColumn = Number(left![1]);
  const rightColumn = Number(right![1]);
  return row === right![0] &&
    leftColumn === 5 && rightColumn === leftColumn + 1 &&
    row >= 'D' && row >= CINEMA_EXIT_ROW &&
    cinemaObstructed(left!) !== cinemaObstructed(right!);
}

type Cell = readonly [number, number];
type Mark = { label: string; at: Cell };

export const LETTERS: { label: string; marks: Mark[] }[] = [
  { label: 'Folio A', marks: [
    { label: 'Paseo', at: [0, 0] }, { label: 'Iván', at: [2, 0] }, { label: 'Paula', at: [4, 0] },
    { label: 'Mañana', at: [1, 2] }, { label: 'Casa', at: [3, 3] },
  ] },
  { label: 'Folio B', marks: [
    { label: 'Noche', at: [4, 0] }, { label: 'Paula', at: [1, 1] }, { label: 'Venecia', at: [3, 2] },
    { label: 'Iván', at: [2, 3] }, { label: 'Junio', at: [0, 3] },
  ] },
  { label: 'Folio C', marks: [
    { label: 'Iván', at: [0, 0] }, { label: 'Flores', at: [2, 1] }, { label: 'Juntos', at: [1, 2] },
    { label: 'Paula', at: [3, 3] }, { label: 'Domingo', at: [4, 2] },
  ] },
];

export const ENVELOPES = [
  { label: 'Marfil', color: '#d8bf95', windows: [[1, 1], [3, 2]] },
  { label: 'Verde', color: '#668b79', windows: [[1, 1], [2, 3]] },
  { label: 'Granate', color: '#a76571', windows: [[1, 1], [4, 1]] },
] as const;

export const LETTER_COLUMNS = 5;
export const LETTER_ROWS = 4;

export function moveLetterMark([x, y]: Cell, dx: number, dy: number, turned: boolean): Cell {
  return [(turned ? LETTER_COLUMNS - 1 - x : x) + dx, (turned ? LETTER_ROWS - 1 - y : y) + dy];
}

export function readEnvelope(letter: number, envelope: number, dx: number, dy: number, turned: boolean) {
  return ENVELOPES[envelope]!.windows.map(([wx, wy]) => LETTERS[letter]!.marks.find(({ at }) => {
    const [x, y] = moveLetterMark(at, dx, dy, turned);
    return x === wx && y === wy;
  })?.label);
}

export function letterIsUpright(letter: number, turned: boolean) {
  return (letter === 1) === turned;
}

export function envelopeMatches(letter: number, envelope: number, dx: number, dy: number, turned: boolean) {
  const [first, second] = readEnvelope(letter, envelope, dx, dy, turned);
  return first === 'Iván' && second === 'Paula' && letterIsUpright(letter, turned);
}
