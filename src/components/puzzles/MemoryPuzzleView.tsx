import { useEffect, useState } from 'react';
import { shuffleDifferent } from '../../lib/puzzles';
import type { MemoryPuzzle } from '../../types';

export function MemoryPuzzleView({ puzzle, seed, onSolved }: { puzzle: MemoryPuzzle; seed: number; onSolved: () => void }) {
  const [cards] = useState(() => shuffleDifferent(puzzle.photos.flatMap((_, index) => [index, index]), seed));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [turns, setTurns] = useState(0);
  useEffect(() => {
    if (open.length !== 2) return;
    const first = cards[open[0]!]!;
    if (first === cards[open[1]!]) {
      const next = [...matched, first];
      setMatched(next);
      setOpen([]);
      if (next.length === puzzle.photos.length) onSolved();
      return;
    }
    const timer = window.setTimeout(() => setOpen([]), 850);
    return () => window.clearTimeout(timer);
  }, [open, cards, matched, puzzle.photos.length, onSolved]);

  return (
    <div>
      <p className="game-count" role="status">Parejas {matched.length} de {puzzle.photos.length} · Intentos {turns}</p>
      <div className="memory-cards">
        {cards.map((photoIndex, index) => {
          const visible = open.includes(index) || matched.includes(photoIndex);
          return <button key={index} type="button" className={'memory-card' + (visible ? ' is-open' : '')}
            aria-label={visible ? puzzle.photos[photoIndex]!.alt : 'Carta ' + (index + 1)}
            disabled={visible || open.length === 2} onClick={() => {
              if (open.length === 1) setTurns(turns + 1);
              setOpen([...open, index]);
            }}>
            {visible ? <img src={puzzle.photos[photoIndex]!.src} alt="" draggable={false} /> : <span aria-hidden="true">♥</span>}
          </button>;
        })}
      </div>
    </div>
  );
}
