export const AGENDA_START = 9 * 60;
export const AGENDA_END = 21 * 60 + 30;
export const DATE_DURATION = 3 * 60;

export type Slot = { from: number; to: number };
type Event = Slot & { label: string; exam?: true };
type AgendaDay = { label: string; short: string; ivan: Event[]; partner: Event[]; florist: Slot[] };

export function formatAgendaTime(time: number) {
  return String(Math.floor(time / 60)).padStart(2, '0') + ':' + String(time % 60).padStart(2, '0');
}

const appointment = (from: number, to: number, label: string, exam?: true): Event => ({ from, to, label, ...(exam && { exam }) });

export const AGENDA: AgendaDay[] = [
  { label: 'Lunes', short: 'Lun', ivan: [appointment(540, 690, 'Clase'), appointment(810, 900, 'Biblioteca')], partner: [appointment(600, 750, 'Seminario'), appointment(1080, 1170, 'Repaso')], florist: [{ from: 600, to: 1140 }] },
  { label: 'Martes', short: 'Mar', ivan: [appointment(570, 690, 'Examen', true), appointment(1020, 1140, 'Entreno')], partner: [appointment(540, 720, 'Clase'), appointment(900, 960, 'Tutoría')], florist: [{ from: 600, to: 1140 }] },
  { label: 'Miércoles', short: 'Mié', ivan: [appointment(600, 750, 'Último examen', true), appointment(1050, 1200, 'Comida familiar')], partner: [appointment(540, 690, 'Clase'), appointment(990, 1080, 'Grupo de estudio')], florist: [{ from: 600, to: 1140 }] },
  { label: 'Jueves', short: 'Jue', ivan: [appointment(540, 840, 'Prácticas'), appointment(1140, 1290, 'Compromiso familiar')], partner: [appointment(600, 780, 'Último examen', true), appointment(810, 900, 'Entrega de trabajos'), appointment(1200, 1290, 'Cena familiar')], florist: [{ from: 570, to: 870 }] },
  { label: 'Viernes', short: 'Vie', ivan: [appointment(540, 900, 'Clase y prácticas'), appointment(1200, 1290, 'Turno')], partner: [appointment(540, 960, 'Turno'), appointment(1260, 1290, 'Recado')], florist: [{ from: 960, to: 1170 }] },
  { label: 'Sábado', short: 'Sáb', ivan: [appointment(540, 930, 'Ayuda en casa'), appointment(1230, 1290, 'Cena familiar')], partner: [appointment(540, 930, 'Turno'), appointment(1230, 1290, 'Compromiso familiar')], florist: [{ from: 970, to: 1170 }] },
  { label: 'Domingo', short: 'Dom', ivan: [appointment(600, 720, 'Entreno')], partner: [appointment(720, 810, 'Comida familiar')], florist: [] },
];

export const START_TIMES = Array.from({ length: (AGENDA_END - AGENDA_START - DATE_DURATION - 30) / 30 + 1 },
  (_, index) => AGENDA_START + index * 30);

const lastExam = AGENDA.flatMap((day, index) => [...day.ivan, ...day.partner]
  .filter((event) => event.exam).map((event) => index * 1440 + event.to)).reduce((latest, exam) => Math.max(latest, exam), 0);

export function firstDatePlan(start: number) {
  const finish = start + DATE_DURATION;
  return {
    finish,
    ivan: { from: start - 60, to: finish + 30 },
    partner: { from: start - 30, to: finish + 30 },
    florist: { from: start - 40, to: start - 25 },
  };
}

export function isFirstDateSlot(dayIndex: number, start: number) {
  const day = AGENDA[dayIndex];
  if (!day || !START_TIMES.includes(start)) return false;
  const plan = firstDatePlan(start);
  const free = (slot: Slot, events: Event[]) => slot.from >= AGENDA_START && slot.to <= AGENDA_END &&
    events.every((event) => slot.to <= event.from || slot.from >= event.to);
  return dayIndex * 1440 + Math.min(plan.ivan.from, plan.partner.from) >= lastExam &&
    free(plan.ivan, day.ivan) && free(plan.partner, day.partner) &&
    day.florist.some((slot) => plan.florist.from >= slot.from && plan.florist.to <= slot.to);
}

