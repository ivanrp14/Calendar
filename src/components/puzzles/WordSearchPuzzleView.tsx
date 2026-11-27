import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { WordSearchPuzzle } from '../../types';

interface Props {
  puzzle: WordSearchPuzzle;
  onSolved: () => void;
}

type Cell = { row: number; column: number };
const keyOf = ({ row, column }: Cell) => row + ':' + column;

export function WordSearchPuzzleView({ puzzle, onSolved }: Props) {
  const [selected, setSelected] = useState<Cell[]>([]);
  const [found, setFound] = useState<{ word: string; cells: Cell[] }[]>([]);
  const [dragging, setDragging] = useState(false);
  const [announce, setAnnounce] = useState('');
  const startCell = useRef<Cell | null>(null);

  const selectLine = (end: Cell) => {
    const start = startCell.current;
    if (!start) return;
    const rowDelta = end.row - start.row;
    const columnDelta = end.column - start.column;
    if (rowDelta !== 0 && columnDelta !== 0 && Math.abs(rowDelta) !== Math.abs(columnDelta)) return;
    const length = Math.max(Math.abs(rowDelta), Math.abs(columnDelta));
    setSelected(Array.from({ length: length + 1 }, (_, index) => ({
      row: start.row + index * Math.sign(rowDelta),
      column: start.column + index * Math.sign(columnDelta),
    })));
  };

  const finish = (cells: Cell[]) => {
    const letters = cells.map(({ row, column }) => puzzle.grid[row]?.[column] ?? '').join('');
    const reversed = [...letters].reverse().join('');
    const word = puzzle.words.find((entry) => !found.some((item) => item.word === entry) && (entry === letters || entry === reversed));
    if (word) {
      const next = [...found, { word, cells }];
      setFound(next);
      setAnnounce(`Encontradas ${next.length} de ${puzzle.words.length}. Quedan ${puzzle.words.length - next.length}.`);
      if (next.length === puzzle.words.length) onSolved();
    } else {
      setAnnounce('La selección no forma una palabra. Sigue buscando.');
    }
    setDragging(false);
    startCell.current = null;
    setSelected([]);
  };

  const cellFromPointer = (event: ReactPointerEvent<HTMLDivElement>): Cell | undefined => {
    const element = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLButtonElement>('.word-cell');
    return element ? { row: Number(element.dataset.row), column: Number(element.dataset.column) } : undefined;
  };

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
            if (!dragging) return;
            const cell = cellFromPointer(event);
            if (cell) selectLine(cell);
          }}
          onPointerUp={() => finish(selected)}
          onPointerCancel={() => { setDragging(false); startCell.current = null; setSelected([]); }}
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
                  event.preventDefault();
                  startCell.current = cell;
                  setDragging(true);
                  setSelected([cell]);
                }}
                onClick={() => {
                  if (dragging) return;
                  const prior = startCell.current;
                  if (!prior) {
                    startCell.current = cell;
                    setSelected([cell]);
                    return;
                  }
                  const dr = cell.row - prior.row;
                  const dc = cell.column - prior.column;
                  const length = Math.max(Math.abs(dr), Math.abs(dc));
                  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return;
                  finish(Array.from({ length: length + 1 }, (_, index) => ({
                    row: prior.row + index * Math.sign(dr),
                    column: prior.column + index * Math.sign(dc),
                  })));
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
      <p className="feedback" role="status">{announce}</p>
    </div>
  );
}
