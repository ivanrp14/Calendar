import type { CalendarDay, CalendarStatus, Progress, SolveMethod } from '../types';
import { isDayOpen } from './dates';
import { isPlayable } from './puzzles';

/**
 * Marca una casilla como completada. Solo lo hace si la casilla ya está abierta por fecha
 * y está realmente configurada; en otro caso devuelve el mismo objeto sin cambios.
 * No depende de ninguna otra casilla (la 24 no exige haber jugado las anteriores).
 */
export function completeDay(
  progress: Progress,
  day: CalendarDay,
  method: SolveMethod,
  status: CalendarStatus,
): Progress {
  if (!isDayOpen(status, day.number) || !isPlayable(day)) return progress;
  if (day.puzzle?.type === 'photo-map' && day.puzzle.targets.some((target) => !target.location)) return progress;
  if (progress.completed[day.number]) return progress;
  return { ...progress, completed: { ...progress.completed, [day.number]: method } };
}

export function markHint(progress: Progress, day: CalendarDay): Progress {
  if (progress.hinted.includes(day.number)) return progress;
  return { ...progress, hinted: [...progress.hinted, day.number] };
}
