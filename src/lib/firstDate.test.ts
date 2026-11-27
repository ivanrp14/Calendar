import { expect, it } from 'vitest';
import { AGENDA, START_TIMES, isFirstDateSlot } from './firstDate';

it('solo hay una franja que respeta ambas agendas, los exámenes, los trayectos y la floristería', () => {
  const valid = AGENDA.flatMap((day, index) => START_TIMES.filter((time) => isFirstDateSlot(index, time))
    .map((time) => ({ day: day.label, time })));
  expect(valid).toEqual([{ day: 'Sábado', time: 17 * 60 }]);
  expect(isFirstDateSlot(5, 16 * 60 + 30)).toBe(false);
  expect(isFirstDateSlot(5, 17 * 60 + 30)).toBe(false);
  expect(isFirstDateSlot(5, 17 * 60 + 15)).toBe(false);
});
