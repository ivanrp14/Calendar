import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { DEMO_PROGRESS_KEY, PROGRESS_KEY, saveProgress } from './lib/storage';

beforeEach(() => window.localStorage.clear());

describe('panel de desarrollo', () => {
  it('Reiniciar progreso borra el progreso real y el de la demo y remonta la portada', async () => {
    saveProgress(PROGRESS_KEY, { completed: { 1: 'solved', 2: 'solved' }, hinted: [1] });
    saveProgress(DEMO_PROGRESS_KEY, { completed: { 24: 'solved' }, hinted: [] });

    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText(/2 de 24 luces encendidas/)).toBeTruthy();

    const panel = screen.getByText('Panel de desarrollo').closest('details') as HTMLDetailsElement;
    panel.open = true;

    await user.click(within(panel).getByRole('button', { name: 'Reiniciar progreso' }));

    expect(window.localStorage.getItem(PROGRESS_KEY)).toBeNull();
    expect(window.localStorage.getItem(DEMO_PROGRESS_KEY)).toBeNull();
    expect(screen.getByText(/0 de 24 luces encendidas/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Volver a los sobres/ })).toBeNull();
  });
});
