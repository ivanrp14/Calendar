export const BAR_SIZE = 6;
export const WAITER = 0;
export const EXIT_ROW = 2;
export const OPTIMAL_MOVES = 23;

export type Axis = 'x' | 'y';
type Kind = 'waiter' | 'table' | 'guests' | 'chairs';
type Piece = { label: string; axis: Axis; size: number; kind: Kind };

export const BAR_PIECES: readonly Piece[] = [
  { label: 'Camarero', axis: 'x', size: 2, kind: 'waiter' },
  { label: 'Banqueta del fondo', axis: 'x', size: 2, kind: 'chairs' },
  { label: 'Clientes junto a la pared', axis: 'y', size: 2, kind: 'guests' },
  { label: 'Mesa de los cafés', axis: 'x', size: 2, kind: 'table' },
  { label: 'Sillas de la entrada', axis: 'x', size: 2, kind: 'chairs' },
  { label: 'Mesa larga', axis: 'y', size: 3, kind: 'table' },
  { label: 'Sillas del fondo', axis: 'y', size: 2, kind: 'chairs' },
  { label: 'Mesa de las tapas', axis: 'x', size: 2, kind: 'table' },
  { label: 'Mesa del fondo', axis: 'x', size: 2, kind: 'table' },
  { label: 'Clientes junto a la salida', axis: 'y', size: 2, kind: 'guests' },
  { label: 'Clientes del centro', axis: 'y', size: 2, kind: 'guests' },
  { label: 'Sillas junto a la barra', axis: 'x', size: 2, kind: 'chairs' },
  { label: 'Clientes al fondo', axis: 'x', size: 2, kind: 'guests' },
];

export const INITIAL_BAR: readonly number[] = [12, 31, 24, 1, 4, 8, 15, 26, 33, 17, 3, 6, 28];

export function barCell(position: number) {
  return { row: Math.floor(position / BAR_SIZE), column: position % BAR_SIZE };
}

export function barStep(axis: Axis) {
  return axis === 'x' ? 1 : BAR_SIZE;
}

export function slideAxis(start: number, end: number): Axis {
  return barCell(start).row === barCell(end).row ? 'x' : 'y';
}

export function legalDestinations(positions: readonly number[], index: number) {
  const piece = BAR_PIECES[index]!;
  const start = positions[index]!;
  const occupied = new Uint8Array(BAR_SIZE ** 2);
  for (const [other, placed] of BAR_PIECES.entries()) {
    if (other === index) continue;
    for (let offset = 0; offset < placed.size; offset++) {
      occupied[positions[other]! + offset * barStep(placed.axis)] = 1;
    }
  }

  const { row, column } = barCell(start);
  const width = piece.axis === 'x' ? piece.size : 1;
  const height = piece.axis === 'y' ? piece.size : 1;
  const axes: Axis[] = piece.kind === 'table' ? ['x', 'y'] : [piece.axis];
  const destinations: number[] = [];
  for (const axis of axes) {
    const coordinate = axis === 'x' ? column : row;
    const length = axis === 'x' ? width : height;
    for (const direction of [-1, 1]) {
      for (let distance = 1; ; distance++) {
        const displacement = distance * direction;
        if (coordinate + displacement < 0 || coordinate + displacement + length > BAR_SIZE) break;
        const candidate = start + displacement * barStep(axis);
        let blocked = false;
        for (let offset = 0; offset < piece.size; offset++) {
          if (occupied[candidate + offset * barStep(piece.axis)]) {
            blocked = true;
            break;
          }
        }
        if (blocked) break;
        destinations.push(candidate);
      }
    }
  }
  return destinations;
}

export function delivered(positions: readonly number[]) {
  return positions[WAITER] === EXIT_ROW * BAR_SIZE + BAR_SIZE - BAR_PIECES[WAITER]!.size;
}
