import type { CalendarDay, CalendarStatus, Progress } from '../types';
import { isDayOpen } from '../lib/dates';
import { isPlayable } from '../lib/puzzles';
import { HeartIcon } from './Decorations';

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
        const clickable = state === 'today' || state === 'pending' || state === 'solved';
        return (
          <li key={day.number}>
            <button
              type="button"
              style={{ animationDelay: `${day.number * 30}ms` }}
              className={`cell cell-${state}`}
              disabled={!clickable}
              data-day={day.number}
              onClick={() => onOpen(day.number)}
              aria-label={`Casilla ${day.number}, ${label.aria}`}
            >
              <span className="cell-flap" aria-hidden="true" />
              <span className="cell-seal">
                {day.number}
              </span>
              <span className="cell-label" aria-hidden="true">
                {state === 'solved' && <HeartIcon className="cell-heart" />}
                {label.short}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
