import type { RiverPuzzle } from '../types';

export type RiverKind = 'sheep' | 'wolf';
export type RiverSide = 'left' | 'right';
export interface RiverAnimal { id: string; kind: RiverKind; number: number; side: RiverSide }
export interface RiverState { animals: RiverAnimal[]; boat: RiverSide; crossings: number }

export function initialRiver(puzzle: RiverPuzzle): RiverState {
  return {
    animals: (['sheep', 'wolf'] as const).flatMap((kind) =>
      Array.from({ length: kind === 'sheep' ? puzzle.sheep : puzzle.wolves }, (_, index) => ({
        id: kind + '-' + (index + 1), kind, number: index + 1, side: 'left' as const,
      }))),
    boat: 'left',
    crossings: 0,
  };
}

export function crossRiver(puzzle: RiverPuzzle, state: RiverState, passengers: string[]): RiverState | null {
  if (!passengers.length || passengers.length > puzzle.capacity || new Set(passengers).size !== passengers.length ||
    passengers.some((id) => !state.animals.some((animal) => animal.id === id && animal.side === state.boat))) return null;
  const destination: RiverSide = state.boat === 'left' ? 'right' : 'left';
  const animals = state.animals.map((animal) => passengers.includes(animal.id) ? { ...animal, side: destination } : animal);
  const safe = (side: RiverSide) => {
    const sheep = animals.filter((animal) => animal.side === side && animal.kind === 'sheep').length;
    const wolves = animals.filter((animal) => animal.side === side && animal.kind === 'wolf').length;
    return sheep === 0 || sheep >= wolves;
  };
  if (!safe('left') || !safe('right')) return null;
  return { animals, boat: destination, crossings: state.crossings + 1 };
}
