import { describe, expect, it } from 'vitest';
import { INITIAL_MACHINE, runMachine, type MachineConfig } from './toothbrush';

describe('recorrido del cepillo', () => {
  const solved: MachineConfig = {
    ...INITIAL_MACHINE, red: { ...INITIAL_MACHINE.red, angle: 8 },
    blue: { ...INITIAL_MACHINE.blue, angle: 8 }, cupX: 931,
  };

  it('cae de la segunda rampa directamente al vaso', () => {
    const attempt = runMachine(solved);
    expect(attempt.success).toBe(true);
    expect(attempt.contacts).toEqual(['red', 'blue', 'cup']);
  });

  it('cambia el punto de caída al inclinar la segunda rampa', () => {
    expect(runMachine(INITIAL_MACHINE).success).toBe(false);
    const normal = runMachine(solved);
    const steeper = runMachine({ ...solved, blue: { ...solved.blue, angle: 16 } });
    expect(steeper.cupLanding!.x).toBeGreaterThan(normal.cupLanding!.x);
    expect(steeper.success).toBe(false);
    expect(runMachine({ ...solved, cupX: INITIAL_MACHINE.cupX }).success).toBe(false);
  });
});
