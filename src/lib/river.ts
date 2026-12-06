import type { RiverPuzzle } from '../types';

const kibbleCrop = [938, 699, 358, 230] as const;

export const riverCargo = {
  nala: { name: 'Nala', pet: true, crop: [1020, 3, 622, 690] },
  luka: { name: 'Luka', pet: true, crop: [65, 151, 351, 525] },
  lily: { name: 'Lily', pet: true, crop: [558, 153, 387, 513] },
  'kibble-1': { name: 'Pienso 1', pet: false, crop: kibbleCrop },
  'kibble-2': { name: 'Pienso 2', pet: false, crop: kibbleCrop },
  'kibble-3': { name: 'Pienso 3', pet: false, crop: kibbleCrop },
} as const;

export type RiverId = keyof typeof riverCargo;
export type RiverSide = 'left' | 'right';
export interface RiverState {
  cargo: { id: RiverId; side: RiverSide }[];
  boat: RiverSide;
  crossings: number;
}

export const riverRule = 'Si en una orilla hay pienso, nunca puede haber más mascotas que cuencos. En una orilla sin pienso puede haber cualquier número de mascotas.';

export function initialRiver(): RiverState {
  return {
    cargo: (Object.keys(riverCargo) as RiverId[]).map((id) => ({ id, side: 'left' })),
    boat: 'left',
    crossings: 0,
  };
}

export function crossRiver(puzzle: RiverPuzzle, state: RiverState, passengers: RiverId[]): { next: RiverState } | { error: string } {
  if (!passengers.length || passengers.length > puzzle.capacity || new Set(passengers).size !== passengers.length ||
    passengers.some((id) => !state.cargo.some((item) => item.id === id && item.side === state.boat))) {
    return { error: 'Elige una o dos fichas de esta orilla.' };
  }

  const destination: RiverSide = state.boat === 'left' ? 'right' : 'left';
  const cargo = state.cargo.map((item) => passengers.includes(item.id) ? { ...item, side: destination } : item);
  for (const side of ['left', 'right'] as const) {
    const bank = cargo.filter((item) => item.side === side);
    const pets = bank.filter(({ id }) => riverCargo[id].pet).length;
    const bowls = bank.length - pets;
    if (bowls > 0 && pets > bowls) {
      const location = side === 'left' ? 'salida' : 'llegada';
      return { error: `En la orilla de ${location} quedarían más mascotas que cuencos. Cambia las fichas antes de cruzar.` };
    }
  }
  return { next: { cargo, boat: destination, crossings: state.crossings + 1 } };
}
