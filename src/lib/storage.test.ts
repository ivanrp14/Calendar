import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoDays } from '../content/demo';
import { days } from '../content/days';
import { getDays, mergeDays } from '../content';
import type { CalendarDay } from '../types';
import { completeDay } from './progress';
import { isPlayable } from './puzzles';
import {
  DEMO_PROGRESS_KEY,
  PROGRESS_KEY,
  emptyProgress,
  loadProgress,
  parseProgress,
  saveProgress,
} from './storage';

beforeEach(() => window.localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('persistencia', () => {
  it('usa claves versionadas y distintas para real y demo', () => {
    expect(PROGRESS_KEY).toContain(':v1:');
    expect(DEMO_PROGRESS_KEY).toContain(':v1:');
    expect(PROGRESS_KEY).not.toBe(DEMO_PROGRESS_KEY);
  });

  it('guarda y recupera', () => {
    const p = { completed: { 3: 'solved' as const }, hinted: [3] };
    expect(saveProgress(PROGRESS_KEY, p)).toBe(true);
    expect(loadProgress(PROGRESS_KEY)).toEqual(p);
    expect(loadProgress(DEMO_PROGRESS_KEY)).toEqual(emptyProgress());
  });

  it('datos corruptos no rompen nada', () => {
    for (const raw of ['{no json', 'null', '[]', '"x"', '{"completed":5,"hinted":"a"}']) {
      expect(parseProgress(raw)).toEqual(emptyProgress());
    }
    window.localStorage.setItem(PROGRESS_KEY, '%%%');
    expect(loadProgress(PROGRESS_KEY)).toEqual(emptyProgress());
  });

  it('descarta entradas inválidas pero conserva las buenas', () => {
    const p = parseProgress('{"completed":{"1":"solved","99":"solved","2":"hack"},"hinted":[1,1,"x",50]}');
    expect(p).toEqual({ completed: { 1: 'solved' }, hinted: [1] });
  });

  it('si el navegador no deja guardar, no lanza', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cuota');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(saveProgress(PROGRESS_KEY, emptyProgress())).toBe(false);
    expect(loadProgress(PROGRESS_KEY)).toEqual(emptyProgress());
  });
});

describe('casillas sin configurar y demo', () => {
  const open = { phase: 'after' } as const;

  it('una casilla sin configurar no se puede completar', () => {
    const unset: CalendarDay[] = [{ number: 10, title: '', instructions: '' }];
    expect(unset.every((day) => !isPlayable(day))).toBe(true);
    for (const d of unset) {
      const after = completeDay(emptyProgress(), d, 'solved', open);
      expect(after.completed).toEqual({});
    }
  });

  it('la demo no se carga en la vista normal', () => {
    const normal = getDays(false);
    expect(normal.some((d) => /demo/i.test(d.title))).toBe(false);
    expect(normal[23]?.puzzle?.type).toBe('christmas-tree');
    expect(getDays(true)[23]?.puzzle?.type).toBe('match');
  });

  it('tampoco se completa una casilla configurada si aún no ha llegado su fecha', () => {
    const d24 = demoDays.find((d) => d.number === 24) as CalendarDay;
    expect(completeDay(emptyProgress(), d24, 'solved', { phase: 'before' }).completed).toEqual({});
    expect(completeDay(emptyProgress(), d24, 'solved', { phase: 'open', today: 23 }).completed).toEqual({});
  });

  it('la 24 se completa sin progreso previo', () => {
    const d24 = demoDays.find((d) => d.number === 24) as CalendarDay;
    const p = completeDay(emptyProgress(), d24, 'revealed', { phase: 'open', today: 24 });
    expect(p.completed).toEqual({ 24: 'revealed' });
  });

  it('mergeDays sustituye solo por número', () => {
    const merged = mergeDays(days, demoDays);
    expect(merged).toHaveLength(24);
    expect(merged[4]).toBe(days[4]);
    expect(merged[0]).toBe(demoDays[0]);
    expect(merged[1]).toBe(days[1]);
  });
});
