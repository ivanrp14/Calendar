import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { shuffleDifferent } from '../../lib/puzzles';
import type { AlbumPuzzle } from '../../types';
import { Gallery, Lightbox } from '../Photos';

interface Drag { id: string; pointerId: number; startX: number; startY: number; x: number; y: number; moved: boolean }

export function AlbumPuzzleView({ puzzle, seed, onSolved }: { puzzle: AlbumPuzzle; seed: number; onSolved: () => void }) {
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [openPhoto, setOpenPhoto] = useState<number | null>(null);
  const [ghost, setGhost] = useState<Drag | null>(null);
  const [feedback, setFeedback] = useState('');
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const finished = useRef(false);
  const cards = useMemo(() => shuffleDifferent(puzzle.entries, seed), [puzzle.entries, seed]);
  const used = new Set(Object.values(matches));
  const done = puzzle.entries.every((entry) => matches[entry.id] === entry.id);

  const place = (id: string, slot: string) => {
    if (used.has(id)) return;
    if (id !== slot) {
      setFeedback('Esta foto pertenece a otra fecha. Prueba en otra página.');
      return;
    }
    setMatches((previous) => ({ ...previous, [slot]: id }));
    setSelected(null);
    setFeedback('¡Foto colocada!');
  };
  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const next = { ...current, x: event.clientX, y: event.clientY,
      moved: current.moved || Math.hypot(event.clientX - current.startX, event.clientY - current.startY) > 6 };
    drag.current = next;
    if (next.moved) setGhost(next);
  };
  const release = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    setGhost(null);
    if (!current.moved) return;
    suppressClick.current = true;
    window.setTimeout(() => { suppressClick.current = false; }, 0);
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-album-slot]');
    if (target?.dataset.albumSlot) place(current.id, target.dataset.albumSlot);
    else setFeedback('Suelta la foto sobre una página del álbum.');
  };
  const ghostPhoto = puzzle.entries.find((entry) => entry.id === ghost?.id)?.photo;

  return (
    <div className="dated-album" onPointerMove={move} onPointerUp={release}
      onPointerCancel={() => { drag.current = null; setGhost(null); }}
      onLostPointerCapture={() => { drag.current = null; setGhost(null); }}>
      <p className="game-count" aria-live="polite">Fotos colocadas {Object.keys(matches).length} de {puzzle.entries.length}</p>
      <p className="album-instruction">Elige una foto y toca su fecha, o arrástrala hasta la página. Puedes ampliarla con la lupa.</p>
      <div className="album-workspace">
        <section className="album-book" aria-label="Páginas del álbum">
          {puzzle.entries.map((entry) => (
            <div className={'album-dated-page' + (matches[entry.id] ? ' is-filled' : '')} key={entry.id}>
              <button type="button" className="album-date-slot" data-album-slot={entry.id}
                aria-label={matches[entry.id] ? entry.date + ', foto colocada' : 'Colocar foto en ' + entry.date}
                disabled={!!matches[entry.id]} onClick={() => {
                  if (suppressClick.current) return;
                  if (selected) place(selected, entry.id);
                  else setFeedback('Elige una foto primero.');
                }}>
                {matches[entry.id] ? <img src={entry.photo.src} alt={entry.photo.alt} draggable={false} /> : (
                  <span className="album-empty-slot"><span aria-hidden="true">✧</span>Coloca una foto</span>
                )}
              </button>
              <span className="album-date-tag">{entry.date}</span>
            </div>
          ))}
        </section>
        <section className="album-photos-tray" aria-labelledby="album-tray-title">
          <h3 id="album-tray-title">Fotos por colocar</h3>
          <div className="album-tray-grid">
            {cards.filter((entry) => !used.has(entry.id)).map((entry) => (
              <div key={entry.id} className={'album-tray-card' + (selected === entry.id ? ' is-selected' : '')}>
                <button type="button" className="album-select-photo" aria-label={'Elegir foto: ' + entry.photo.alt}
                  aria-pressed={selected === entry.id} onDragStart={(event) => event.preventDefault()}
                  onPointerDown={(event) => {
                    if (event.button !== 0) return;
                    suppressClick.current = false;
                    event.currentTarget.setPointerCapture?.(event.pointerId);
                    drag.current = { id: entry.id, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, moved: false };
                  }}
                  onClick={() => { if (!suppressClick.current) { setSelected(entry.id); setFeedback('Ahora elige la fecha para esta foto.'); } }}>
                  <img src={entry.photo.src} alt="" draggable={false} />
                </button>
                <button type="button" className="album-zoom-photo" aria-label={'Ampliar foto: ' + entry.photo.alt}
                  onClick={() => setOpenPhoto(puzzle.entries.indexOf(entry))}>Ampliar</button>
              </div>
            ))}
          </div>
          {done && <p>¡Todas las fotos están en su página!</p>}
        </section>
      </div>
      <p className="feedback" role="status">{feedback}</p>
      {done && <button type="button" className="btn btn-primary" onClick={() => {
        if (finished.current) return;
        finished.current = true;
        onSolved();
      }}>Guardar nuestro álbum</button>}
      {puzzle.extraPhotos && <Gallery photos={puzzle.extraPhotos} title="Más recuerdos" />}
      {openPhoto !== null && <Lightbox photos={puzzle.entries.map((entry) => entry.photo)} index={openPhoto} onChange={setOpenPhoto} onClose={() => setOpenPhoto(null)} />}
      {ghost && ghostPhoto && createPortal(
        <div className="dated-album-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
          <img src={ghostPhoto.src} alt="" />
        </div>, document.body,
      )}
    </div>
  );
}
