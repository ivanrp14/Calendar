import { render, screen, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PuzzleRenderer } from './PuzzleRenderer';
import { shuffleDifferent } from '../../lib/puzzles';
import type { Puzzle } from '../../types';
import { days } from '../../content/days';
import { laterDays } from '../../content/laterDays';
import { canPack, occupiedPacking, rotatePacking, type PackedPiece } from '../../lib/packing';

const photo = (name: string) => ({ src: '/' + name + '.jpg', alt: name });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe('juegos de los últimos días', () => {
  it('el misterio tiene un único culpable que miente y permite corregir una acusación', async () => {
    const puzzle = days.find((day) => day.number === 6)!.puzzle!;
    if (puzzle.type !== 'mystery') throw new Error('El día 6 debe ser el misterio.');
    const statements: Record<string, (culprit: string) => boolean> = {
      lily: (culprit) => culprit !== 'nala' && culprit !== 'luka',
      nala: (culprit) => culprit !== 'maya' && culprit !== 'lily',
      luka: (culprit) => culprit === 'merlin' || culprit === 'nala',
      maya: (culprit) => culprit !== 'nala' && culprit !== 'maya',
      merlin: (culprit) => culprit !== 'merlin',
    };
    const possible = puzzle.suspects.filter(({ id }) => {
      const liars = puzzle.suspects.filter((suspect) => !statements[suspect.id]!(id));
      return liars.length === 1 && liars[0]!.id === id;
    });
    expect(possible.map((suspect) => suspect.id)).toEqual([puzzle.culpritId]);

    const user = userEvent.setup();
    const solved = vi.fn();
    render(<PuzzleRenderer puzzle={puzzle} seed={14} onSolved={solved} />);
    const accuse = screen.getByRole('button', { name: 'Acusar' }) as HTMLButtonElement;
    expect(accuse.disabled).toBe(true);
    await user.click(screen.getByRole('radio', { name: /^Lily/ }));
    await user.click(accuse);
    expect(screen.getByText(/No encaja con todas las declaraciones/)).toBeTruthy();
    expect(solved).not.toHaveBeenCalled();
    await user.click(screen.getByRole('radio', { name: /^Merlin/ }));
    await user.click(accuse);
    expect(solved).toHaveBeenCalledOnce();
  });
  it('el álbum coloca cada foto en su fecha y permite ampliar las imágenes', async () => {
    const user = userEvent.setup();
    const solved = vi.fn();
    const puzzle = laterDays.find((day) => day.number === 12)!.puzzle!;
    if (puzzle.type !== 'album') throw new Error('El día 12 debe ser un álbum.');
    render(<PuzzleRenderer puzzle={puzzle} seed={12} onSolved={solved} />);
    await user.click(screen.getByRole('button', { name: /Ampliar foto: Selfie de los dos dentro del coche/ }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    const first = puzzle.entries[0]!;
    await user.click(screen.getByRole('button', { name: 'Elegir foto: ' + first.photo.alt }));
    await user.click(screen.getByRole('button', { name: 'Colocar foto en ' + puzzle.entries[1]!.date }));
    expect(screen.getByText(/pertenece a otra fecha/)).toBeTruthy();
    for (const [index, entry] of puzzle.entries.entries()) {
      if (index) await user.click(screen.getByRole('button', { name: 'Elegir foto: ' + entry.photo.alt }));
      await user.click(screen.getByRole('button', { name: 'Colocar foto en ' + entry.date }));
    }
    expect(solved).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Guardar nuestro álbum' }));
    expect(solved).toHaveBeenCalledOnce();
  });
  it('la maleta tiene una solución completa y rechaza solapamientos y salidas', async () => {
    const puzzle = laterDays.find((day) => day.number === 18)!.puzzle!;
    if (puzzle.type !== 'packing') throw new Error('El día 18 debe ser la maleta.');
    const solution: PackedPiece[] = [
      { id: 'ropa', x: 0, y: 0, rotation: 0 }, { id: 'camara', x: 3, y: 0, rotation: 0 },
      { id: 'cepillo', x: 5, y: 0, rotation: 0 }, { id: 'toalla', x: 0, y: 2, rotation: 0 },
      { id: 'zapatos', x: 2, y: 2, rotation: 0 }, { id: 'cargador', x: 4, y: 2, rotation: 0 },
      { id: 'neceser', x: 2, y: 3, rotation: 0 },
      { id: 'pasaporte', x: 0, y: 5, rotation: 0 }, { id: 'paraguas', x: 3, y: 5, rotation: 0 },
    ];
    const packed: PackedPiece[] = [];
    for (const placement of solution) {
      expect(canPack(puzzle, packed, placement)).toBe(true);
      packed.push(placement);
    }
    expect(new Set(packed.flatMap((entry) => occupiedPacking(puzzle, entry).map(String))).size).toBe(36);
    expect(canPack(puzzle, [solution[0]!], { id: 'camara', x: 1, y: 0, rotation: 0 })).toBe(false);
    expect(canPack(puzzle, [], { id: 'ropa', x: 5, y: 0, rotation: 0 })).toBe(false);
    expect(new Set(rotatePacking(puzzle.pieces[0]!.cells, 4).map(String))).toEqual(new Set(puzzle.pieces[0]!.cells.map(String)));

    const user = userEvent.setup();
    const solved = vi.fn();
    render(<PuzzleRenderer puzzle={puzzle} seed={18} onSolved={solved} />);
    for (const placement of solution) {
      const index = puzzle.pieces.findIndex((piece) => piece.id === placement.id);
      const piece = puzzle.pieces[index]!;
      await user.click(screen.getByRole('button', { name: 'Elegir ' + piece.label }));
      for (let turn = 0; turn < (4 - index % 4) % 4; turn++) {
        await user.click(screen.getByRole('button', { name: 'Girar objeto 90°' }));
      }
      await user.click(screen.getByRole('button', { name: 'Fila ' + (placement.y + 1) + ', columna ' + (placement.x + 1) + ', colocar objeto' }));
    }
    expect(solved).not.toHaveBeenCalled();
    expect(screen.getByText('Objetos en la maleta 9 de 9')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Cerrar la maleta y salir de viaje' }));
    expect(solved).toHaveBeenCalledOnce();
  });
  it('reconstruye el primer chat en orden y conserva las respuestas citadas', async () => {
    const user = userEvent.setup();
    const solved = vi.fn();
    const puzzle = days.find((day) => day.number === 9)!.puzzle!;
    if (puzzle.type !== 'chat') throw new Error('El día 9 debe ser el chat.');
    render(<PuzzleRenderer puzzle={puzzle} seed={9} onSolved={solved} />);
    await user.click(screen.getByRole('button', { name: /mmmm yo cuando acabe exámenes/ }));
    expect(document.querySelectorAll('.chat-message')).toHaveLength(0);
    expect(solved).not.toHaveBeenCalled();
    for (const message of puzzle.messages) {
      await user.click(screen.getByRole('button', { name: (message.sender === 'ivan' ? 'Iván ' : 'Tú ') + message.text }));
    }
    expect(document.querySelectorAll('.chat-message')).toHaveLength(6);
    expect(document.querySelector('.chat-message blockquote')?.textContent).toBe('cuando dices que la tenemos?');
    expect(solved).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Guardar nuestra conversación' }));
    expect(solved).toHaveBeenCalledOnce();
  });
  it('exige acertar todas las preguntas y permite corregir una respuesta', async () => {
    const user = userEvent.setup();
    const solved = vi.fn();
    const puzzle: Puzzle = { type: 'text-rounds', rounds: [
      { question: 'Primera cerradura', answers: ['Venecia'] },
      { question: 'Última cerradura', answers: ['Nara'] },
    ] };
    render(<PuzzleRenderer puzzle={puzzle} seed={24} onSolved={solved} />);
    await user.type(screen.getByRole('textbox'), 'Roma');
    await user.click(screen.getByRole('button', { name: 'Comprobar' }));
    expect(solved).not.toHaveBeenCalled();
    await user.clear(screen.getByRole('textbox'));
    await user.type(screen.getByRole('textbox'), 'venecia');
    await user.click(screen.getByRole('button', { name: 'Comprobar' }));
    expect(screen.getByLabelText('Última cerradura')).toBeTruthy();
    expect(solved).not.toHaveBeenCalled();
    await user.type(screen.getByRole('textbox'), 'Nara');
    await user.click(screen.getByRole('button', { name: 'Comprobar' }));
    expect(solved).toHaveBeenCalledOnce();
  });

  it('completa la foto del día 11 únicamente al colocar las 25 piezas', async () => {
    const user = userEvent.setup();
    const solved = vi.fn();
    const image = document.createElement('img');
    Object.defineProperties(image, { naturalWidth: { value: 1000 }, naturalHeight: { value: 750 } });
    vi.spyOn(window, 'Image').mockImplementation(function () { return image; });
    const puzzle = laterDays.find((day) => day.number === 11)?.puzzle;
    if (puzzle?.type !== 'tiles') throw new Error('El día 11 debe ser el puzle de la foto.');
    render(<PuzzleRenderer puzzle={puzzle} seed={11} onSolved={solved} />);
    fireEvent.load(image);
    const board = document.querySelector('.torn-board')!;
    vi.spyOn(board, 'getBoundingClientRect').mockReturnValue({
      left: 0, top: 0, right: 1000, bottom: 750, width: 1000, height: 750, x: 0, y: 0, toJSON: () => ({}),
    });
    await user.click(screen.getByRole('button', { name: 'Pieza 1' }));
    fireEvent.click(board, { clientX: 900, clientY: 700 });
    expect(screen.getByText('Piezas encajadas 0 de 25')).toBeTruthy();
    for (let index = 0; index < 25; index++) {
      await user.click(screen.getByRole('button', { name: 'Pieza ' + (index + 1) }));
      fireEvent.click(board, { clientX: (index % 5 + 0.5) * 1000 / 5, clientY: (Math.floor(index / 5) + 0.5) * 750 / 5 });
    }
    expect(solved).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Guardar nuestro recuerdo' }));
    expect(solved).toHaveBeenCalledOnce();
  });

  it('el memory cierra las cartas distintas y completa tras todas las parejas', async () => {
    vi.useFakeTimers();
    const solved = vi.fn();
    render(<PuzzleRenderer puzzle={{ type: 'memory', photos: [photo('Canal'), photo('Coche')] }} seed={15} onSolved={solved} />);
    const cards = shuffleDifferent([0, 0, 1, 1], 15);
    fireEvent.click(screen.getByRole('button', { name: 'Carta 1' }));
    const different = cards.findIndex((entry) => entry !== cards[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Carta ' + (different + 1) }));
    expect(solved).not.toHaveBeenCalled();
    await act(async () => { vi.advanceTimersByTime(900); });
    expect(screen.getByRole('button', { name: 'Carta 1' })).toBeTruthy();
    for (const item of [0, 1]) {
      for (const [index, value] of cards.entries()) {
        if (value === item) fireEvent.click(screen.getByRole('button', { name: 'Carta ' + (index + 1) }));
      }
    }
    expect(solved).toHaveBeenCalledOnce();
  });

  it('la maleta rechaza objetos extra y permite volver a estudiar', async () => {
    const user = userEvent.setup();
    const solved = vi.fn();
    render(<PuzzleRenderer puzzle={{ type: 'recall', items: ['Cámara', 'Cargador'], options: ['Libro', 'Cámara', 'Cargador'] }} seed={18} onSolved={solved} />);
    await user.click(screen.getByRole('button', { name: 'Cerrar la maleta' }));
    await user.click(screen.getByRole('button', { name: 'Libro' }));
    await user.click(screen.getByRole('button', { name: 'Cámara' }));
    await user.click(screen.getByRole('button', { name: 'Comprobar' }));
    expect(solved).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Volver a mirar' }));
    await user.click(screen.getByRole('button', { name: 'Cerrar la maleta' }));
    await user.click(screen.getByRole('button', { name: 'Cámara' }));
    await user.click(screen.getByRole('button', { name: 'Cargador' }));
    await user.click(screen.getByRole('button', { name: 'Comprobar' }));
    expect(solved).toHaveBeenCalledOnce();
  });
});
