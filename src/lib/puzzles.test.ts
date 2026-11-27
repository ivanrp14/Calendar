import { describe, expect, it } from 'vitest';
import { demoDays } from '../content/demo';
import { days } from '../content/days';
import type { CalendarDay, ChoosePuzzle, MatchPuzzle, OrderPuzzle } from '../types';
import {
  checkChoice,
  checkMatch,
  checkOrder,
  describeSolution,
  hasReward,
  isPlayable,
  shuffleDifferent,
  validateDay,
  validatePuzzle,
} from './puzzles';

const choose: ChoosePuzzle = {
  type: 'choose',
  question: '¿Cuál?',
  options: [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
  ],
  correctId: 'b',
};
const order: OrderPuzzle = {
  type: 'order',
  prompt: 'Ordena',
  items: [
    { id: 'x', label: 'X' },
    { id: 'y', label: 'Y' },
    { id: 'z', label: 'Z' },
  ],
  correctOrder: ['y', 'z', 'x'],
};
const match: MatchPuzzle = {
  type: 'match',
  prompt: 'Une',
  pairs: [
    { id: 'p1', left: 'L1', right: 'R1' },
    { id: 'p2', left: 'L2', right: 'R2' },
  ],
};

describe('validación de puzles', () => {
  it('acepta definiciones correctas', () => {
    expect(validatePuzzle(choose)).toEqual([]);
    expect(validatePuzzle(order)).toEqual([]);
    expect(validatePuzzle(match)).toEqual([]);
  });

  it('elegir: rechaza respuesta inexistente, pocas opciones e ids repetidos', () => {
    expect(validatePuzzle({ ...choose, correctId: 'zzz' })).not.toEqual([]);
    expect(validatePuzzle({ ...choose, options: [{ id: 'a', label: 'A' }] })).not.toEqual([]);
    expect(
      validatePuzzle({ ...choose, options: [{ id: 'a', label: 'A' }, { id: 'a', label: 'B' }], correctId: 'a' }),
    ).not.toEqual([]);
  });

  it('ordenar: el orden correcto debe ser una permutación', () => {
    expect(validatePuzzle({ ...order, correctOrder: ['y', 'z'] })).not.toEqual([]);
    expect(validatePuzzle({ ...order, correctOrder: ['y', 'y', 'x'] })).not.toEqual([]);
    expect(validatePuzzle({ ...order, correctOrder: ['y', 'z', 'q'] })).not.toEqual([]);
  });

  it('emparejar: exige 2+ parejas y columnas sin repetidos', () => {
    expect(validatePuzzle({ ...match, pairs: [{ id: 'p1', left: 'L', right: 'R' }] })).not.toEqual([]);
    expect(
      validatePuzzle({
        ...match,
        pairs: [
          { id: 'p1', left: 'L', right: 'R1' },
          { id: 'p2', left: 'L', right: 'R2' },
        ],
      }),
    ).not.toEqual([]);
  });
});

describe('comprobación de respuestas', () => {
  it('elegir', () => {
    expect(checkChoice(choose, 'b')).toBe(true);
    expect(checkChoice(choose, 'a')).toBe(false);
    expect(checkChoice(choose, null)).toBe(false);
  });
  it('ordenar', () => {
    expect(checkOrder(order, ['y', 'z', 'x'])).toBe(true);
    expect(checkOrder(order, ['x', 'y', 'z'])).toBe(false);
    expect(checkOrder(order, ['y', 'z'])).toBe(false);
  });
  it('emparejar', () => {
    expect(checkMatch(match, { p1: 'p1', p2: 'p2' })).toBe(true);
    expect(checkMatch(match, { p1: 'p2', p2: 'p1' })).toBe(false);
    expect(checkMatch(match, { p1: 'p1' })).toBe(false);
  });
  it('describeSolution da la misma salida para cada tipo', () => {
    expect(describeSolution(choose)).toEqual(['B']);
    expect(describeSolution(order)).toEqual(['1. Y', '2. Z', '3. X']);
    expect(describeSolution(match)).toEqual(['L1 → R1', 'L2 → R2']);
  });
});

describe('mezcla', () => {
  it('nunca devuelve el orden original y es determinista', () => {
    const items = ['a', 'b', 'c', 'd'];
    for (let seed = 0; seed < 50; seed++) {
      const a = shuffleDifferent(items, seed);
      expect(a).not.toEqual(items);
      expect([...a].sort()).toEqual(items);
      expect(shuffleDifferent(items, seed)).toEqual(a);
    }
  });
});

describe('contenido', () => {
  it('los ejemplos demo son jugables, sin premio y de los tres tipos', () => {
    expect(demoDays.map((d) => d.number)).toEqual([1, 3, 24]);
    expect(demoDays.map((d) => d.puzzle?.type)).toEqual(['choose', 'order', 'match']);
    for (const d of demoDays) {
      expect(validateDay(d)).toEqual([]);
      expect(d.reward).toBeUndefined();
    }
  });

  it('el contenido real tiene 24 casillas únicas y ninguna demo cargada', () => {
    expect(days.map((d) => d.number)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    for (const d of days) {
      expect(d.title).not.toMatch(/demo/i);
      expect(validateDay(d)).toEqual([]);
    }
  });

  it('una casilla sin puzle no es jugable', () => {
    const empty: CalendarDay = { number: 5, title: '', instructions: '', hint: '' };
    expect(isPlayable(empty)).toBe(false);
  });

  it('un premio vacío no cuenta como premio', () => {
    const base = demoDays[0] as CalendarDay;
    expect(hasReward(base)).toBe(false);
    expect(hasReward({ ...base, reward: { title: '', description: '  ' } })).toBe(false);
    expect(hasReward({ ...base, reward: { title: 'T', description: 'D' } })).toBe(true);
  });
});
