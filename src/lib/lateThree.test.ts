import { describe, expect, it } from 'vitest';
import {
  CINEMA_COLUMNS, CINEMA_ROWS, ENVELOPES, LETTERS, START_MILKSHAKE,
  cinemaSeatsFit, envelopeMatches, milkshakeShared, pourMilkshake, type Milkshake,
} from './lateThree';

describe('puzles de los días 20 al 22', () => {
  it('permite repartir el batido a partes iguales y no vierte en un recipiente lleno', () => {
    let levels: Milkshake = START_MILKSHAKE;
    expect(pourMilkshake(levels, 1, 0)).toBe(levels);
    const moves = [[0, 1], [1, 2], [2, 0], [1, 2], [0, 1], [1, 2], [2, 0]] as const;
    for (const [from, to] of moves) {
      levels = pourMilkshake(levels, from, to);
      expect(levels.reduce((total, amount) => total + amount, 0)).toBe(8);
    }
    expect(milkshakeShared(levels)).toBe(true);
  });

  it('la sala tiene una sola pareja que satisface las pistas', () => {
    const allSeats = CINEMA_ROWS.flatMap((row) => CINEMA_COLUMNS.map((column) => row + column));
    const pairs = allSeats.flatMap((first, index) => allSeats.slice(index + 1)
      .map((second) => [first, second]).filter(cinemaSeatsFit));
    expect(pairs).toEqual([['E5', 'E6']]);
  });

  it('solo una combinación muestra ambos nombres del derecho', () => {
    const matches: unknown[][] = [];
    for (const letter of LETTERS.keys()) {
      for (const envelope of ENVELOPES.keys()) {
        for (const x of [-1, 0, 1]) {
          for (const y of [-1, 0, 1]) {
            for (const turned of [false, true]) {
              if (envelopeMatches(letter, envelope, x, y, turned)) matches.push([letter, envelope, x, y, turned]);
            }
          }
        }
      }
    }
    expect(matches).toEqual([[1, 1, -1, 1, true]]);
  });
});
