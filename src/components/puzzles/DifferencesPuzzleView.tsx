import { useState, type MouseEvent } from 'react';
import type { DifferencesPuzzle } from '../../types';

interface Props {
  puzzle: DifferencesPuzzle;
  onSolved: () => void;
}

export function DifferencesPuzzleView({ puzzle, onSolved }: Props) {
  const [found, setFound] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');
  const count = puzzle.differences.length;

  const select = (event: MouseEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;
    // Prefer the most precise region when two differences share the same area.
    const candidates = puzzle.differences.map((spot) => ({
      spot,
      distance: Math.hypot(x - spot.x, (y - spot.y) * bounds.height / bounds.width) / spot.radius,
    })).filter(({ distance }) => distance <= 1).sort((a, b) => a.distance - b.distance);
    const match = candidates[0]?.spot;
    if (!match) {
      setFeedback('Prueba en otro detalle de la foto.');
      return;
    }
    if (found.includes(match.id)) {
      setFeedback('Esta diferencia ya está marcada.');
      return;
    }
    const next = [...found, match.id];
    setFound(next);
    setFeedback('¡Diferencia encontrada!');
    if (next.length === count) onSolved();
  };

  return (
    <div className="differences-game">
      <p className="puzzle-prompt">{puzzle.prompt}</p>
      <p className="word-count" aria-live="polite">Diferencias encontradas: {found.length} de {count} · Quedan: {count - found.length}</p>
      <div className="differences-pair">
        <figure className="difference-reference">
          <figcaption>Original</figcaption>
          <img src={puzzle.original} alt="Foto original de los dos niños" draggable={false} />
        </figure>
        <figure className="difference-reference">
          <figcaption>Encuentra las diferencias aquí</figcaption>
          <button
            type="button"
            className="difference-image"
            onClick={select}
            onDragStart={(event) => event.preventDefault()}
            aria-label="Foto modificada. Toca una diferencia."
          >
            <img src={puzzle.modified} alt="Foto con diferencias" draggable={false} />
            {found.map((id) => {
              const spot = puzzle.differences.find((entry) => entry.id === id);
              return spot ? <span key={id} className="difference-mark" style={{ left: `${spot.x}%`, top: `${spot.y}%` }} /> : null;
            })}
          </button>
        </figure>
      </div>
      <p className="feedback" role="status">{feedback}</p>
    </div>
  );
}
