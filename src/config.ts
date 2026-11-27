/**
 * Configuración global del calendario. Año y zona horaria viven SOLO aquí.
 */
export const CALENDAR_YEAR = 2026;
export const CALENDAR_MONTH = 12; // diciembre
export const DAY_COUNT = 24;
export const TIME_ZONE = 'Europe/Madrid';

/** Prefijo de las claves de localStorage (versionadas en lib/storage.ts). */
export const STORAGE_PREFIX = `adviento-${CALENDAR_YEAR}`;

/** Textos editables. */
export const TEXTS = {
  /** Línea pequeña sobre el título. */
  eyebrow: `Diciembre ${CALENDAR_YEAR} · ${DAY_COUNT} sorpresas`,
  title: 'Nuestro Adviento',
  /** Mensaje de bienvenida mientras las casillas siguen bloqueadas (antes del 1 de diciembre). */
  welcomeMessage:
    'Veinticuatro sobres, uno para cada día hasta Navidad. El primero se abre el 1 de diciembre; cada uno que abras encenderá una luz sobre el canal.',
  /** Mensaje mientras el calendario está en curso. */
  duringMessage:
    'Abre el sobre de hoy o vuelve a cualquiera de los anteriores. Sin prisas y sin orden: cada uno enciende una luz.',
  /** Título del cordel de fotos de la portada. */
  galleryTitle: 'Nuestros momentos',
  /** Mensaje a partir del 25 de diciembre. */
  afterMessage: 'Ya es Navidad. Todos los sobres preparados siguen aquí para volver a abrirlos cuando quieras.',
} as const;
