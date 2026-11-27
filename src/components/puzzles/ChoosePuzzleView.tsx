import { useState } from 'react';
import { checkChoice } from '../../lib/puzzles';
import type { ChoosePuzzle } from '../../types';

interface Props {
  puzzle: ChoosePuzzle;
  onSolved: () => void;
}

export function ChoosePuzzleView({ puzzle, onSolved }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);

  const check = () => {
    if (checkChoice(puzzle, selected)) onSolved();
    else setWrong(true);
  };

  return (
    <div className="puzzle">
      <p className="puzzle-prompt" id="choose-q">
        {puzzle.question}
      </p>
      <div role="radiogroup" aria-labelledby="choose-q" className="options">
        {puzzle.options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={selected === o.id}
            className={`option ${selected === o.id ? 'is-selected' : ''}`}
            onClick={() => {
              setSelected(o.id);
              setWrong(false);
            }}
          >
            {o.label}
          </button>
        ))}
      </div>
      <button type="button" className="btn btn-primary" disabled={selected === null} onClick={check}>
        Comprobar
      </button>
      <p className="feedback" role="status">
        {wrong ? 'Esa no es. Prueba con otra opción.' : ''}
      </p>
    </div>
  );
}
