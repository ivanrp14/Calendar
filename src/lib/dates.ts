import { CALENDAR_MONTH, CALENDAR_YEAR, DAY_COUNT, TIME_ZONE } from '../config';
import type { CalendarStatus, MadridDate } from '../types';

/**
 * Día natural de calendario en Europe/Madrid para un instante dado.
 * No depende de la zona horaria del dispositivo.
 */
export function getMadridDate(instant: Date): MadridDate {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(instant);
  const pick = (type: string): number => {
    const value = parts.find((p) => p.type === type)?.value;
    return Number(value);
  };
  return { year: pick('year'), month: pick('month'), day: pick('day') };
}

const toKey = (d: MadridDate): number => d.year * 10000 + d.month * 100 + d.day;

export function getCalendarStatus(date: MadridDate): CalendarStatus {
  const key = toKey(date);
  const first = toKey({ year: CALENDAR_YEAR, month: CALENDAR_MONTH, day: 1 });
  const last = toKey({ year: CALENDAR_YEAR, month: CALENDAR_MONTH, day: DAY_COUNT });
  if (key < first) return { phase: 'before' };
  if (key <= last) return { phase: 'open', today: date.day };
  return { phase: 'after' };
}

export function getStatusAt(instant: Date): CalendarStatus {
  return getCalendarStatus(getMadridDate(instant));
}

/** ¿Ha llegado ya la fecha de esta casilla? (No mira si está configurada.) */
export function isDayOpen(status: CalendarStatus, dayNumber: number): boolean {
  switch (status.phase) {
    case 'before':
      return false;
    case 'open':
      return dayNumber <= status.today;
    case 'after':
      return true;
  }
}

/** Parsea 'YYYY-MM-DD' como día de calendario (sin pasar por Date/UTC). */
export function parseDateInput(value: string): MadridDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    return null;
  }
  return { year, month, day };
}

export function formatDateInput(d: MadridDate): string {
  const p = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${p(d.year, 4)}-${p(d.month)}-${p(d.day)}`;
}
