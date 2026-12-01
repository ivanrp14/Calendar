import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { WordSearchPuzzle } from '../../types';

interface Props {
  puzzle: WordSearchPuzzle;
  onSolved: () => void;
}

type Cell = { row: number; column: number };
const keyOf = ({ row, column }: Cell) => row + ':' + column;

function lineBetween(start: Cell, end: Cell): Cell[] {
  const dr = end.row - start.row;
  const dc = end.column - start.column;
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return [];
  return Array.from({ length: Math.max(Math.abs(dr), Math.abs(dc)) + 1 }, (_, index) => ({
    row: start.row + index * Math.sign(dr),
    column: start.column + index * Math.sign(dc),
  }));
}

export function WordSearchPuzzleView({ puzzle, onSolved }: Props) {
  const [selected, setSelected] = useState<Cell[]>([]);
  const [found, setFound] = useState<{ word: string; cells: Cell[] }[]>([]);
  const [announce, setAnnounce] = useState('');
  const drag = useRef<{ pointerId: number; start: Cell } | null>(null);
  const keyboardStart = useRef<Cell | null>(null);

  function finish(cells: Cell[]) {
    const letters = cells.map(({ row, column }) => puzzle.grid[row]?.[column] ?? '').join('');
    const reversed = [...letters].reverse().join('');
    const word = puzzle.words.find((entry) => !found.some((item) => item.word === entry) && (entry === letters || entry === reversed));
    if (word) {
      const next = [...found, { word, cells }];
      setFound(next);
      setAnnounce('');
      if (next.length === puzzle.words.length) onSolved();
    } else {
      setAnnounce('La selección no forma una palabra nueva. Sigue buscando.');
    }
    setSelected([]);
  }

  function cellFromPointer(event: ReactPointerEvent<HTMLDivElement>): Cell | undefined {
    const hit = document.elementFromPoint ? document.elementFromPoint(event.clientX, event.clientY) : event.target;
    const element = hit instanceof Element ? hit.closest<HTMLButtonElement>('.word-cell') : null;
    if (element && event.currentTarget.contains(element)) {
      return { row: Number(element.dataset.row), column: Number(element.dataset.column) };
    }
  }

  return (
    <div className="word-search">
      <p className="puzzle-prompt">{puzzle.prompt}</p>
      <p className="word-count" aria-live="polite">
        Palabras encontradas: {found.length} de {puzzle.words.length} · Quedan: {puzzle.words.length - found.length}
      </p>
      <div className="word-grid-wrap">
        <div
          className="word-grid"
          role="group"
          aria-label="Cuadrícula de letras. Arrastra desde la primera hasta la última letra."
          onPointerMove={(event) => {
            if (!drag.current || drag.current.pointerId !== event.pointerId) return;
            const cell = cellFromPointer(event);
            if (cell) setSelected(lineBetween(drag.current.start, cell));
          }}
          onPointerUp={(event) => {
            if (!drag.current || drag.current.pointerId !== event.pointerId) return;
            const { start } = drag.current;
            drag.current = null;
            const end = cellFromPointer(event);
            if (end && keyOf(start) !== keyOf(end)) finish(lineBetween(start, end));
            else setSelected([]);
          }}
          onLostPointerCapture={() => { drag.current = null; setSelected([]); }}
          onPointerCancel={() => { drag.current = null; setSelected([]); }}
        >
          {puzzle.grid.map((row, rowIndex) => row.map((letter, columnIndex) => {
            const cell = { row: rowIndex, column: columnIndex };
            const isSelected = selected.some((entry) => keyOf(entry) === keyOf(cell));
            const isFound = found.some((item) => item.cells.some((entry) => keyOf(entry) === keyOf(cell)));
            return (
              <button
                type="button"
                key={keyOf(cell)}
                className={'word-cell' + (isSelected ? ' is-selected' : '') + (isFound ? ' is-found' : '')}
                data-row={rowIndex}
                data-column={columnIndex}
                onPointerDown={(event) => {
                  if (drag.current || event.button > 0) return;
                  event.preventDefault();
                  keyboardStart.current = null;
                  drag.current = { pointerId: event.pointerId, start: cell };
                  event.currentTarget.parentElement?.setPointerCapture?.(event.pointerId);
                  setAnnounce('');
                  setSelected([cell]);
                }}
                onClick={(event) => {
                  if (event.detail !== 0 || drag.current) return;
                  const start = keyboardStart.current;
                  if (start) {
                    keyboardStart.current = null;
                    finish(lineBetween(start, cell));
                  } else {
                    keyboardStart.current = cell;
                    setSelected([cell]);
                  }
                }}
                aria-label={`Fila ${rowIndex + 1}, columna ${columnIndex + 1}, ${letter}`}
                aria-pressed={isSelected}
              >
                {letter}
              </button>
            );
          }))}
        </div>
      </div>
      {found.length > 0 && <ul className="word-bank" aria-label="Palabras encontradas">
        {found.map(({ word }) => <li className="is-found" key={word}>{word}</li>)}
      </ul>}
      <p className="feedback" role="status">{announce}</p>
    </div>
  );
}
