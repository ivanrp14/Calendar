import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RiverPuzzleView } from './RiverPuzzleView';
import { crossRiver, initialRiver } from '../../lib/river';
import { laterDays } from '../../content/laterDays';

const puzzle = laterDays.find((day) => day.number === 17)?.puzzle;
if (puzzle?.type !== 'river') throw new Error('El día 17 debe ser la travesía del río.');

describe('la travesía del río', () => {
  it('rechaza viajes vacíos, sobrecargas y orillas peligrosas sin cambiar el estado', () => {
    const initial = initialRiver();
    expect(initial.cargo).toHaveLength(6);
    expect(crossRiver(puzzle, initial, [])).toHaveProperty('error');
    expect(crossRiver(puzzle, initial, ['luka', 'nala', 'kibble-1'])).toHaveProperty('error');
    expect(crossRiver(puzzle, initial, ['kibble-1', 'kibble-2'])).toHaveProperty('error', expect.stringContaining('orilla de salida'));
    expect(crossRiver(puzzle, initial, ['luka', 'luka'])).toHaveProperty('error');
    expect(initial.cargo.every((item) => item.side === 'left')).toBe(true);

    const first = crossRiver(puzzle, initial, ['nala', 'luka']);
    if (!('next' in first)) throw new Error(first.error);
    const back = crossRiver(puzzle, first.next, ['nala']);
    if (!('next' in back)) throw new Error(back.error);
    expect(crossRiver(puzzle, back.next, ['nala', 'kibble-1'])).toHaveProperty('error', expect.stringContaining('orilla de llegada'));
  });

  it('permite corregir un viaje, deshacerlo y completar una solución', async () => {
    const user = userEvent.setup();
    const solved = vi.fn();
    render(<RiverPuzzleView puzzle={puzzle} onSolved={solved} />);
    const click = async (name: string) => user.click(screen.getByRole('button', { name }));
    await click('Pienso 1, subir a la barca');
    await click('Pienso 2, subir a la barca');
    await click('Cruzar el río');
    expect(screen.getByText(/En la orilla de salida quedarían más mascotas que cuencos/)).toBeTruthy();
    expect(document.querySelector('.river-summary-label')?.textContent).toBe('Viajes 0');
    await click('Pienso 1, bajar de la barca');
    await click('Pienso 2, bajar de la barca');
    await click('Nala, subir a la barca');
    await click('Luka, subir a la barca');
    await click('Cruzar el río');
    expect(document.querySelector('.river-summary-label')?.textContent).toBe('Viajes 1');
    await click('Deshacer cruce');
    expect(document.querySelector('.river-summary-label')?.textContent).toBe('Viajes 0');
    const trips = [
      ['Nala', 'Luka'], ['Nala'], ['Nala', 'Lily'], ['Nala'], ['Pienso 1', 'Pienso 2'], ['Luka', 'Pienso 1'],
      ['Pienso 1', 'Pienso 3'], ['Lily'], ['Nala', 'Luka'], ['Nala'], ['Nala', 'Lily'],
    ];
    for (const trip of trips) {
      for (const animal of trip) await click(animal + ', subir a la barca');
      await click('Cruzar el río');
    }
    expect(screen.getByText('¡Todos han cruzado con el pienso!')).toBeTruthy();
    expect(solved).not.toHaveBeenCalled();
    await click('Terminar la travesía');
    expect(solved).toHaveBeenCalledOnce();
  });
});
