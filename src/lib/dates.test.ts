import { describe, expect, it } from 'vitest';
import { getCalendarStatus, getMadridDate, getStatusAt, isDayOpen, parseDateInput } from './dates';

// Madrid en invierno es UTC+1: la medianoche de Madrid es las 23:00 UTC del día anterior.
describe('límites de fecha en Europe/Madrid', () => {
  it('30 de noviembre: todo cerrado', () => {
    const status = getStatusAt(new Date('2026-11-30T12:00:00Z'));
    expect(status).toEqual({ phase: 'before' });
    expect(isDayOpen(status, 1)).toBe(false);
    expect(isDayOpen(status, 24)).toBe(false);
  });

  it('un segundo antes de la medianoche de Madrid sigue siendo 30 de noviembre', () => {
    expect(getStatusAt(new Date('2026-11-30T22:59:59Z'))).toEqual({ phase: 'before' });
    expect(getMadridDate(new Date('2026-11-30T22:59:59Z'))).toEqual({ year: 2026, month: 11, day: 30 });
  });

  it('medianoche del 1 de diciembre en Madrid: se abre la casilla 1 y solo esa', () => {
    const status = getStatusAt(new Date('2026-11-30T23:00:00Z'));
    expect(status).toEqual({ phase: 'open', today: 1 });
    expect(isDayOpen(status, 1)).toBe(true);
    expect(isDayOpen(status, 2)).toBe(false);
  });

  it('día 24: están abiertas todas las casillas hasta la 24', () => {
    const status = getStatusAt(new Date('2026-12-24T10:00:00Z'));
    expect(status).toEqual({ phase: 'open', today: 24 });
    expect(isDayOpen(status, 24)).toBe(true);
  });

  it('el 24 dura hasta la medianoche de Madrid', () => {
    expect(getStatusAt(new Date('2026-12-24T22:59:59Z'))).toEqual({ phase: 'open', today: 24 });
  });

  it('día 25 (y después): todas siguen accesibles', () => {
    const status = getStatusAt(new Date('2026-12-24T23:00:00Z'));
    expect(status).toEqual({ phase: 'after' });
    for (let n = 1; n <= 24; n++) expect(isDayOpen(status, n)).toBe(true);
    expect(getStatusAt(new Date('2027-02-01T12:00:00Z'))).toEqual({ phase: 'after' });
  });

  it('no abre por error en el mismo mes de otro año', () => {
    expect(getStatusAt(new Date('2025-12-10T12:00:00Z'))).toEqual({ phase: 'before' });
  });

  it('getCalendarStatus trabaja con días de calendario', () => {
    expect(getCalendarStatus({ year: 2026, month: 12, day: 7 })).toEqual({ phase: 'open', today: 7 });
  });
});

describe('parseDateInput', () => {
  it('acepta fechas válidas y rechaza el resto', () => {
    expect(parseDateInput('2026-12-05')).toEqual({ year: 2026, month: 12, day: 5 });
    expect(parseDateInput('2026-02-30')).toBeNull();
    expect(parseDateInput('hola')).toBeNull();
    expect(parseDateInput('')).toBeNull();
  });
});
