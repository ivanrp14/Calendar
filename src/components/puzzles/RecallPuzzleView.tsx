import { useState } from 'react';
import type { RecallPuzzle } from '../../types';

export function RecallPuzzleView({ puzzle, onSolved }: { puzzle: RecallPuzzle; onSolved: () => void }) {
  const [studying, setStudying] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [wrong, setWrong] = useState(false);
  return (
    <div>
      {studying ? <>
        <p className="puzzle-prompt">Mira lo que llevamos en la maleta. Cuando estés lista, la cerramos.</p>
        <ul className="suitcase-items">{puzzle.items.map((item) => <li key={item}>{item}</li>)}</ul>
        <button type="button" className="btn btn-primary" onClick={() => setStudying(false)}>Cerrar la maleta</button>
      </> : <>
        <p className="puzzle-prompt">¿Qué habíamos metido? Elige los {puzzle.items.length} objetos.</p>
        <div className="options">
          {puzzle.options.map((item) => <button type="button" key={item} className={'option' + (selected.includes(item) ? ' is-selected' : '')}
            aria-pressed={selected.includes(item)} onClick={() => {
              setWrong(false);
              setSelected(selected.includes(item) ? selected.filter((entry) => entry !== item) : [...selected, item]);
            }}>{item}</button>)}
        </div>
        <button type="button" className="btn btn-primary" disabled={selected.length !== puzzle.items.length} onClick={() => {
          if (puzzle.items.every((item) => selected.includes(item))) onSolved();
          else setWrong(true);
        }}>Comprobar</button>
        <p className="feedback" role="status">{wrong ? 'Revisa la selección o vuelve a mirar la maleta.' : ''}</p>
        <button type="button" className="btn" onClick={() => { setSelected([]); setWrong(false); setStudying(true); }}>Volver a mirar</button>
      </>}
    </div>
  );
}
