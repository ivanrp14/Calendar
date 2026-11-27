import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RiverPuzzleView } from './RiverPuzzleView';
import { crossRiver, initialRiver } from '../../lib/river';
import type { RiverPuzzle } from '../../types';

const puzzle: RiverPuzzle = { type: 'river', sheep: 3, wolves: 2, capacity: 2 };

describe('la travesía del río', () => {
  it('rechaza viajes vacíos, sobrecargas y orillas peligrosas sin cambiar el estado', () => {
    const initial = initialRiver(puzzle);
    expect(crossRiver(puzzle, initial, [])).toBeNull();
    expect(crossRiver(puzzle, initial, ['wolf-1', 'wolf-2', 'sheep-1'])).toBeNull();
    expect(crossRiver(puzzle, initial, ['sheep-1', 'sheep-2'])).toBeNull();
    expect(crossRiver(puzzle, initial, ['wolf-1', 'wolf-1'])).toBeNull();
    expect(initial.animals.every((animal) => animal.side === 'left')).toBe(true);
  });

  it('permite corregir un viaje, deshacerlo y completar una solución', async () => {
    const user = userEvent.setup();
    const solved = vi.fn();
    render(<RiverPuzzleView puzzle={puzzle} onSolved={solved} />);
    const click = async (name: string) => user.click(screen.getByRole('button', { name }));
    await click('Oveja 1, subir a la barca');
    await click('Oveja 2, subir a la barca');
    await click('Cruzar el río');
    expect(screen.getByText(/quedarían más lobos/)).toBeTruthy();
    expect(document.querySelector('.river-summary-label')?.textContent).toBe('Viajes 0');
    await click('Oveja 1, bajar de la barca');
    await click('Oveja 2, bajar de la barca');
    await click('Lobo 1, subir a la barca');
    await click('Lobo 2, subir a la barca');
    await click('Cruzar el río');
    expect(document.querySelector('.river-summary-label')?.textContent).toBe('Viajes 1');
    await click('Deshacer cruce');
    expect(document.querySelector('.river-summary-label')?.textContent).toBe('Viajes 0');
    const trips = [
      ['Lobo 1', 'Lobo 2'], ['Lobo 1'], ['Oveja 1', 'Oveja 2'],
      ['Oveja 1'], ['Oveja 1', 'Oveja 3'], ['Lobo 2'], ['Lobo 1', 'Lobo 2'],
    ];
    for (const trip of trips) {
      for (const animal of trip) await click(animal + ', subir a la barca');
      await click('Cruzar el río');
    }
    expect(screen.getByText('¡Todos han llegado a la otra orilla!')).toBeTruthy();
    expect(solved).not.toHaveBeenCalled();
    await click('Terminar la travesía');
    expect(solved).toHaveBeenCalledOnce();
  });
});
