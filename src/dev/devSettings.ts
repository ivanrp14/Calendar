import { STORAGE_PREFIX } from '../config';

/** Ajustes SOLO de desarrollo (se usan únicamente si `import.meta.env.DEV`). */
export interface DevSettings {
  demo: boolean;
  /** 'YYYY-MM-DD' interpretado como día de calendario en Madrid; null = fecha real */
  simulatedDate: string | null;
}

export const DEFAULT_DEV_SETTINGS: DevSettings = { demo: false, simulatedDate: null };

const KEY = `${STORAGE_PREFIX}:v1:dev-settings`;

export function loadDevSettings(): DevSettings {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_DEV_SETTINGS;
    const data = JSON.parse(raw) as Partial<DevSettings>;
    return {
      demo: data.demo === true,
      simulatedDate: typeof data.simulatedDate === 'string' ? data.simulatedDate : null,
    };
  } catch {
    return DEFAULT_DEV_SETTINGS;
  }
}

export function saveDevSettings(settings: DevSettings): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* ignorar */
  }
}
