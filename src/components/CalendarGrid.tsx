import type { CalendarDay, CalendarStatus, Progress } from '../types';
import { isDayOpen } from '../lib/dates';
import { isPlayable } from '../lib/puzzles';
import { HeartIcon } from './Decorations';
import { defaultOrnament, Ornament } from './Ornament';

export type CellState = 'locked' | 'today' | 'pending' | 'solved' | 'empty';

export function getCellState(day: CalendarDay, status: CalendarStatus, progress: Progress): CellState {
  if (!isDayOpen(status, day.number)) return 'locked';
  if (!isPlayable(day)) return 'empty';
  if (progress.completed[day.number]) return 'solved';
  if (status.phase === 'open' && status.today === day.number) return 'today';
  return 'pending';
}

const LABELS: Record<CellState, { short: string; aria: string }> = {
  locked: { short: 'Bloqueada', aria: 'bloqueada, aún no ha llegado su día' },
  today: { short: 'Hoy', aria: 'es la de hoy, disponible' },
  pending: { short: 'Pendiente', aria: 'disponible, sin resolver' },
  solved: { short: 'Abierta', aria: 'resuelta' },
  empty: { short: 'Pronto', aria: 'aún sin preparar' },
};

const TILE_STYLES = [
  'book', 'envelope', 'rose', 'ribbon', 'wine', 'envelope', 'rose', 'ivory',
  'ivory', 'wine', 'envelope', 'rose', 'ivory', 'wine', 'ribbon', 'rose',
  'wine', 'ivory', 'rose', 'envelope', 'wine', 'ivory', 'rose', 'book',
] as const;

interface Props {
  days: CalendarDay[];
  status: CalendarStatus;
  progress: Progress;
  onOpen: (dayNumber: number) => void;
}

export function CalendarGrid({ days, status, progress, onOpen }: Props) {
  return (
    <ol className="grid" aria-label="Casillas del calendario">
      {days.map((day) => {
        const state = getCellState(day, status, progress);
        const label = LABELS[state];
        const style = state === 'today' ? 'book' : TILE_STYLES[day.number - 1] ?? 'ivory';
        const clickable = state === 'today' || state === 'pending' || state === 'solved';
        return (
          <li key={day.number}>
            <button
              type="button"
              style={{ animationDelay: `${day.number * 30}ms` }}
              className={`cell cell-${state} cell--${style}`}
              disabled={!clickable}
              data-day={day.number}
              onClick={() => onOpen(day.number)}
              aria-label={`Casilla ${day.number}, ${label.aria}`}
            >
              <span className="cell-number">{String(day.number).padStart(2, '0')}</span>
              {style === 'envelope' ? (
                <span className="cell-wax" aria-hidden="true"><HeartIcon /></span>
              ) : style === 'ribbon' ? (
                <span className="cell-bow" aria-hidden="true" />
              ) : style === 'book' ? (
                <span className="cell-open-book" aria-hidden="true" />
              ) : (
                <svg className="cell-ornament" viewBox="-11 -11 22 22" aria-hidden="true">
                  <Ornament id={day.ornament ?? defaultOrnament(day.number)} />
                </svg>
              )}
              {state === 'locked' ? <span className="cell-status cell-lock" aria-hidden="true" /> : (
                <span className={`cell-status cell-status--${state}`} aria-hidden="true">
                  {state === 'solved' ? <HeartIcon /> : state !== 'pending' && label.short}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
