import { useMemo, useState } from 'react';
import { checkMatch, shuffleDifferent } from '../../lib/puzzles';
import type { MatchPuzzle } from '../../types';

interface Props {
  puzzle: MatchPuzzle;
  seed: number;
  onSolved: () => void;
}

export function MatchPuzzleView({ puzzle, seed, onSolved }: Props) {
  // id izquierdo -> id derecho elegido
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);

  const rightOrder = useMemo(
    () =>
      shuffleDifferent(
        puzzle.pairs.map((p) => p.id),
        seed,
      ),
    [puzzle, seed],
  );

  const leftIds = puzzle.pairs.map((p) => p.id);
  const badgeOf = (leftId: string) => leftIds.indexOf(leftId) + 1;
  const leftForRight = (rightId: string) => Object.keys(assignments).find((l) => assignments[l] === rightId);

  const tapLeft = (id: string) => {
    setWrong(false);
    if (assignments[id] !== undefined) {
      // corregir: deshacer la pareja y volver a elegir
      const next = { ...assignments };
      delete next[id];
      setAssignments(next);
      setSelectedLeft(id);
      return;
    }
    setSelectedLeft(selectedLeft === id ? null : id);
  };

  const tapRight = (rightId: string) => {
    setWrong(false);
    const owner = leftForRight(rightId);
    if (selectedLeft === null) {
      if (owner !== undefined) {
        const next = { ...assignments };
        delete next[owner];
        setAssignments(next);
        setSelectedLeft(owner);
      }
      return;
    }
    const next = { ...assignments };
    if (owner !== undefined) delete next[owner];
    next[selectedLeft] = rightId;
    setAssignments(next);
    setSelectedLeft(null);
  };

  const complete = leftIds.every((id) => assignments[id] !== undefined);

  const check = () => {
    if (checkMatch(puzzle, assignments)) onSolved();
    else setWrong(true);
  };

  const reset = () => {
    setAssignments({});
    setSelectedLeft(null);
    setWrong(false);
  };

  return (
    <div className="puzzle">
      <p className="puzzle-prompt">{puzzle.prompt}</p>
      <p className="puzzle-help">Toca un elemento de la izquierda y luego su pareja de la derecha. Toca una pareja para deshacerla.</p>
      <div className="match">
        <ul className="match-col" aria-label="Elementos">
          {puzzle.pairs.map((p) => {
            const paired = assignments[p.id] !== undefined;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  className={`match-item ${selectedLeft === p.id ? 'is-selected' : ''} ${paired ? 'is-paired' : ''}`}
                  aria-pressed={selectedLeft === p.id}
                  onClick={() => tapLeft(p.id)}
                >
                  {paired && <span className="badge">{badgeOf(p.id)}</span>}
                  {p.left}
                </button>
              </li>
            );
          })}
        </ul>
        <ul className="match-col" aria-label="Parejas">
          {rightOrder.map((rightId) => {
            const pair = puzzle.pairs.find((p) => p.id === rightId);
            const owner = leftForRight(rightId);
            return (
              <li key={rightId}>
                <button
                  type="button"
                  className={`match-item ${owner !== undefined ? 'is-paired' : ''}`}
                  onClick={() => tapRight(rightId)}
                >
                  {owner !== undefined && <span className="badge">{badgeOf(owner)}</span>}
                  {pair?.right}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="actions">
        <button type="button" className="btn btn-primary" disabled={!complete} onClick={check}>
          Comprobar
        </button>
        <button type="button" className="btn" onClick={reset}>
          Empezar de nuevo
        </button>
      </div>
      <p className="feedback" role="status">
        {wrong ? 'Alguna pareja no es correcta. Toca una para deshacerla y cámbiala.' : ''}
      </p>
    </div>
  );
}
