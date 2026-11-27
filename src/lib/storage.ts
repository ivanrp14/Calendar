import { DAY_COUNT, STORAGE_PREFIX } from '../config';
import type { Progress, SolveMethod } from '../types';

/** Claves versionadas. La demo usa una clave distinta para no contaminar el progreso real. */
export const PROGRESS_KEY = `${STORAGE_PREFIX}:v1:progress`;
export const DEMO_PROGRESS_KEY = `${STORAGE_PREFIX}:v1:demo-progress`;

export const emptyProgress = (): Progress => ({ completed: {}, hinted: [] });

/** Conserva el avance de ambos dispositivos y da prioridad a una respuesta resuelta. */
export function mergeProgress(local: Progress, remote: Progress): Progress {
  const completed = { ...local.completed };
  let changed = false;
  for (const [day, method] of Object.entries(remote.completed)) {
    const number = Number(day);
    if (!completed[number] || (completed[number] === 'revealed' && method === 'solved')) {
      completed[number] = method;
      changed = true;
    }
  }
  const hinted = [...new Set([...local.hinted, ...remote.hinted])];
  return changed || hinted.length !== local.hinted.length ? { completed, hinted } : local;
}

const validDay = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= DAY_COUNT;

/** Interpreta lo guardado; cualquier cosa rara devuelve un progreso vacío o parcial, nunca lanza. */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null) return emptyProgress();
    const obj = data as { completed?: unknown; hinted?: unknown };
    const progress = emptyProgress();
    if (typeof obj.completed === 'object' && obj.completed !== null && !Array.isArray(obj.completed)) {
      for (const [key, value] of Object.entries(obj.completed)) {
        const n = Number(key);
        if (validDay(n) && (value === 'solved' || value === 'revealed')) {
          progress.completed[n] = value as SolveMethod;
        }
      }
    }
    if (Array.isArray(obj.hinted)) {
      progress.hinted = [...new Set(obj.hinted.filter(validDay))];
    }
    return progress;
  } catch {
    return emptyProgress();
  }
}

export function loadProgress(key: string): Progress {
  try {
    return parseProgress(window.localStorage.getItem(key));
  } catch {
    return emptyProgress();
  }
}

/** Devuelve false si el navegador no permite guardar (modo privado, cuota...). */
export function saveProgress(key: string, progress: Progress): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* sin acceso a localStorage: nada que borrar */
  }
}
