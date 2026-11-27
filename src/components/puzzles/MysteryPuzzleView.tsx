import { useState } from 'react';
import type { MysteryPuzzle } from '../../types';

export function MysteryPuzzleView({ puzzle, onSolved }: { puzzle: MysteryPuzzle; onSolved: () => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);

  return (
    <div className="mystery-game">
      <div className="mystery-scene">
        <img src={puzzle.image} alt="Lily, Nala, Luka, Maya y Merlin investigan una mancha en el sofá." />
      </div>
      <div className="mystery-case">
        <div className="mystery-case-heading">
          <p className="mystery-eyebrow">El caso del sofá</p>
          <h3>¿Quién ha sido?</h3>
        </div>
        <p className="mystery-prompt" id="mystery-prompt">Lee las declaraciones y elige al culpable.</p>
        <div className="mystery-suspects" role="radiogroup" aria-labelledby="mystery-prompt">
          {puzzle.suspects.map((suspect) => (
            <button key={suspect.id} type="button" role="radio" aria-checked={selected === suspect.id}
              className={'mystery-suspect' + (selected === suspect.id ? ' is-selected' : '')}
              onClick={() => { setSelected(suspect.id); setWrong(false); }}>
              <span className="mystery-suspect-name">{suspect.name}</span>
              <span className="mystery-statement">«{suspect.statement}»</span>
              <span className="mystery-select" aria-hidden="true">{selected === suspect.id ? '✓' : ''}</span>
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-primary" disabled={!selected} onClick={() => {
          if (selected === puzzle.culpritId) onSolved();
          else setWrong(true);
        }}>Acusar</button>
        <p className="feedback" role="status">{wrong ? 'No encaja con todas las declaraciones. Vuelve a investigar.' : ''}</p>
      </div>
    </div>
  );
}
