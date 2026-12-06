import { useEffect, useRef, useState } from 'react';
import { CALENDAR_YEAR } from '../config';
import { HeartBurst } from './Decorations';
import { Gallery, Polaroid } from './Photos';
import { RewardDetails } from './Rewards';
import { hasReward, describeSolution, isPlayable } from '../lib/puzzles';
import { isDayOpen } from '../lib/dates';
import type { CalendarDay, CalendarStatus, SolveMethod } from '../types';
import { PuzzleRenderer } from './puzzles/PuzzleRenderer';

interface Props {
  day: CalendarDay;
  status: CalendarStatus;
  completed: SolveMethod | undefined;
  hinted: boolean;
  isDemo: boolean;
  onComplete: (method: SolveMethod) => void;
  onHint: () => void;
  onClose: () => void;
}

export function DayView({ day, status, completed, hinted, isDemo, onComplete, onHint, onClose }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [replayingAlbum, setReplayingAlbum] = useState(false);
  useEffect(() => {
    document.documentElement.scrollTop = 0;
    headingRef.current?.focus({ preventScroll: true });
  }, [day.number]);

  const solve = () => {
    setCelebrate(true);
    setReplayingAlbum(false);
    onComplete('solved');
  };

  const open = isDayOpen(status, day.number);
  const playable = open && isPlayable(day);
  const puzzle = day.puzzle;
  const canReplay = puzzle?.type === 'trapped-car' || puzzle?.type === 'grandma-safe' || puzzle?.type === 'album' || puzzle?.type === 'mystery' || puzzle?.type === 'river' ||
    puzzle?.type === 'toothbrush' || puzzle?.type === 'madrid-bar' || puzzle?.type === 'pet-hotel' || puzzle?.type === 'venice-route' ||
    puzzle?.type === 'first-date' || puzzle?.type === 'umbrellas' || puzzle?.type === 'pistachio' ||
    puzzle?.type === 'cinema-seats' || puzzle?.type === 'window-letter' || puzzle?.type === 'supply-packing' || puzzle?.type === 'pet-ages' ||
    puzzle?.type === 'road-trip' || puzzle?.type === 'couch-stairs' || puzzle?.type === 'christmas-tree' || puzzle?.type === 'tiles' || puzzle?.type === 'chat';

  return (
    <section className={`day-view day-view--${puzzle?.type ?? 'empty'}`} aria-labelledby="day-title">
      <button type="button" className="btn back" onClick={onClose}>
        Volver a los sobres
      </button>

      {isDemo && <p className="demo-badge">Contenido de demostración (ficticio)</p>}

      <div className="letter">
        <header className="day-header">
          <span className="day-number" aria-hidden="true">
            {day.number}
          </span>
          <div>
            <p className="day-eyebrow">
              {day.number} de diciembre de {CALENDAR_YEAR}
            </p>
            <h2 id="day-title" tabIndex={-1} ref={headingRef}>
              {playable ? day.title : `Casilla ${day.number}`}
            </h2>
          </div>
        </header>

        {!playable || !puzzle ? (
          <p className="notice">
            {open ? 'Esta casilla aún no está preparada.' : 'Esta casilla todavía no se puede abrir.'}
          </p>
        ) : (
          <>
            {completed === undefined || (canReplay && replayingAlbum) ? (
              <>
                <p className="day-intro">{day.instructions}</p>
                <div className="puzzle-stage">
                  <PuzzleRenderer key={day.number} puzzle={puzzle} seed={day.number} onSolved={solve} />
                </div>

                {(day.hint || day.allowReveal !== false) && (
                  <div className="block help">
                    {day.hint && !hinted ? (
                      <button type="button" className="btn" onClick={onHint}>
                        Pedir una pista
                      </button>
                    ) : (
                      <>
                        {day.hint && hinted && (
                          <p className="hint">
                            <strong>Pista:</strong> {day.hint}
                          </p>
                        )}
                        {day.allowReveal !== false && (
                          <button type="button" className="btn" onClick={() => onComplete('revealed')}>
                            Revelar la solución
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="block solved">
                  {celebrate && <HeartBurst />}
                  <h3>{completed === 'solved' ? '¡Resuelto!' : 'Solución'}</h3>
                  <ul className="solution">
                    {describeSolution(puzzle).map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  {puzzle.type === 'mystery' && completed === 'solved' && (
                    <div className="mystery-solution">
                      <h4>Así se resuelve el caso</h4>
                      <p>{puzzle.explanation}</p>
                    </div>
                  )}
                </div>

                {canReplay && <button type="button" className="btn" onClick={() => setReplayingAlbum(true)}>Volver a jugar</button>}
                {puzzle.type === 'album' && (
                  <Gallery photos={[...puzzle.entries.map((entry) => entry.photo), ...(puzzle.extraPhotos ?? [])]} title="Nuestros recuerdos" />
                )}
                {puzzle.type === 'order' && puzzle.layout === 'album' && (
                  <Gallery
                    photos={[...puzzle.correctOrder.flatMap((id) => {
                      const photo = puzzle.items.find((item) => item.id === id)?.photo;
                      return photo ? [photo] : [];
                    }), ...(puzzle.albumPhotos ?? [])]}
                    title="Nuestros recuerdos"
                  />
                )}

                {day.photo && (puzzle.type === 'first-date' || puzzle.type === 'umbrellas' ? (
                  <Gallery photos={[day.photo]} title={puzzle.type === 'umbrellas' ? 'El recuerdo del paraguas amarillo' : 'Nuestra primera conversación'} />
                ) : (
                  <div className="block memory">
                    <h3>Un recuerdo</h3>
                    <Polaroid photo={day.photo} />
                  </div>
                ))}

                {hasReward(day) && day.reward && (
                  <div className="block reward">
                    <h3>Tu premio</h3>
                    <RewardDetails reward={day.reward} />
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
