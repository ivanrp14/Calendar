import { expect, it } from 'vitest';
import { BAR_PIECES, INITIAL_BAR, OPTIMAL_MOVES, delivered, legalDestinations } from './madridBar';

it('el tablero original se puede resolver y no admite atajos por debajo del mínimo anunciado', () => {
  const queue = [{ state: INITIAL_BAR, moves: 0 }];
  const seen = new Set([INITIAL_BAR.join(',')]);
  let minimum: number | undefined;

  for (let cursor = 0; cursor < queue.length; cursor++) {
    const { state, moves } = queue[cursor]!;
    if (delivered(state)) {
      minimum = moves;
      break;
    }
    for (const [index] of BAR_PIECES.entries()) {
      for (const destination of legalDestinations(state, index)) {
        const next = state.map((position, piece) => piece === index ? destination : position);
        const key = next.join(',');
        if (seen.has(key)) continue;
        seen.add(key);
        queue.push({ state: next, moves: moves + 1 });
      }
    }
  }
  expect(minimum).toBe(OPTIMAL_MOVES);
});
