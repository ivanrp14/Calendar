import { days as realDays } from './days';
import { demoDays } from './demo';
import { isPlayable, validateDay } from '../lib/puzzles';
import type { CalendarDay } from '../types';

/** Sustituye por número las casillas de `base` que aparezcan en `overrides`. */
export function mergeDays(base: CalendarDay[], overrides: CalendarDay[]): CalendarDay[] {
  const byNumber = new Map(overrides.map((d) => [d.number, d]));
  return base.map((d) => byNumber.get(d.number) ?? d);
}

export function getDays(useDemo: boolean): CalendarDay[] {
  const all = useDemo ? mergeDays(realDays, demoDays) : realDays;
  if (import.meta.env.DEV) {
    for (const d of all) {
      if (d.puzzle && !isPlayable(d)) {
        console.warn(`Casilla ${d.number} mal configurada, se tratará como sin configurar:`, validateDay(d));
      }
    }
  }
  return all;
}
