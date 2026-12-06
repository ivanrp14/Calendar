import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { shuffleDifferent } from '../../lib/puzzles';
import { tornPhoto, type PhotoFragment } from '../../lib/tornPhoto';
import type { TilesPuzzle } from '../../types';

function Fragment({ piece, src, height, full = false }: { piece: PhotoFragment; src: string; height: number; full?: boolean }) {
  const clip = useId();
  const points = piece.points.map(({ x, y }) => x + ',' + y).join(' ');
  return (
    <svg viewBox={full ? '0 0 1000 ' + height : [piece.x - 2, piece.y - 2, piece.width + 4, piece.height + 4].join(' ')} aria-hidden="true" className="torn-fragment">
      <defs><clipPath id={clip}><polygon points={points} /></clipPath></defs>
      <image href={src} width="1000" height={height} clipPath={'url(#' + clip + ')'} preserveAspectRatio="none" />
      <polygon points={points} fill="none" stroke="#fff8ef" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  );
}

interface Drag { id: number; pointerId: number; startX: number; startY: number; x: number; y: number; moved: boolean }

export function TilesPuzzleView({ puzzle, seed, onSolved }: { puzzle: TilesPuzzle; seed: number; onSolved: () => void }) {
  const [ratio, setRatio] = useState<number | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [placed, setPlaced] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [ghost, setGhost] = useState<Drag | null>(null);
  const [feedback, setFeedback] = useState('');
  const boardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const ignoreClick = useRef(false);
  const completed = useRef(false);
  const height = 1000 / (ratio ?? 4 / 3);
  const pieces = useMemo(() => tornPhoto(puzzle.size, height, seed), [puzzle.size, height, seed]);
  const order = useMemo(() => shuffleDifferent(pieces.map((piece) => piece.id), seed), [pieces, seed]);
  const finished = placed.length === pieces.length;

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => { if (!cancelled) setRatio(img.naturalWidth / img.naturalHeight); };
    img.onerror = () => { if (!cancelled) setLoadError(true); };
    img.src = puzzle.photo.src;
    return () => { cancelled = true; };
  }, [puzzle.photo.src]);

  const place = (id: number, x: number, y: number) => {
    const board = boardRef.current?.getBoundingClientRect();
    if (!board || placed.includes(id) || finished) return;
    const nx = (x - board.left) / board.width;
    const ny = (y - board.top) / board.height;
    const piece = pieces[id]!;
    const cx = (piece.x + piece.width / 2) / 1000;
    const cy = (piece.y + piece.height / 2) / height;
    if (nx < 0 || nx > 1 || ny < 0 || ny > 1 || Math.abs(nx - cx) > 0.53 / puzzle.size || Math.abs(ny - cy) > 0.53 / puzzle.size) {
      setFeedback('Esa pieza encaja en otra zona. Prueba de nuevo.');
      return;
    }
    setPlaced([...placed, id]);
    setSelected(null);
    setFeedback('¡Encaja!');
  };

  const follow = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const moved = drag.moved || Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 5;
    const next = { ...drag, moved, x: event.clientX, y: event.clientY };
    dragRef.current = next;
    if (moved) setGhost(next);
  };
  const release = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setGhost(null);
    if (drag.moved) {
      ignoreClick.current = true;
      window.setTimeout(() => { ignoreClick.current = false; }, 0);
      place(drag.id, event.clientX, event.clientY);
    }
  };
  const active = ghost ? pieces[ghost.id]! : null;
  const boardWidth = boardRef.current?.getBoundingClientRect().width ?? 500;

  return (
    <div className="torn-game" onPointerMove={follow} onPointerUp={release}
      onLostPointerCapture={() => { dragRef.current = null; setGhost(null); }}
      onPointerCancel={() => { dragRef.current = null; setGhost(null); }}>
      <p className="game-count" role="status">Piezas encajadas {placed.length} de {pieces.length}</p>
      {loadError ? <p className="notice">No se ha podido cargar la foto. Vuelve a abrir el sobre para intentarlo otra vez.</p> : !ratio ? (
        <p className="notice">Preparando los trocitos de la foto…</p>
      ) : (
        <div className="torn-workspace" style={{ '--torn-columns': puzzle.size } as CSSProperties}>
          <div className="torn-mat">
            <div className={'torn-board' + (finished ? ' is-complete' : '')} ref={boardRef} style={{ aspectRatio: ratio }}
              onClick={(event) => {
                if (ignoreClick.current) { ignoreClick.current = false; return; }
                if (selected !== null) place(selected, event.clientX, event.clientY);
              }}>
              <span className="torn-board-message" aria-hidden="true">Reconstruye este recuerdo</span>
              {placed.map((id) => <div className="torn-placed" key={id}>
                <Fragment piece={pieces[id]!} src={puzzle.photo.src} height={height} full />
              </div>)}
              {selected !== null && !finished && pieces.filter((piece) => !placed.includes(piece.id)).map((piece) => (
                <button key={piece.id} type="button" className="torn-drop" aria-label={'Colocar en zona ' + (piece.id + 1)}
                  style={{ left: (piece.x + piece.width / 2) / 1000 * 100 + '%', top: (piece.y + piece.height / 2) / height * 100 + '%', width: 85 / puzzle.size + '%', height: 85 / puzzle.size + '%' }}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (ignoreClick.current) { ignoreClick.current = false; return; }
                    const rect = event.currentTarget.getBoundingClientRect();
                    place(selected, rect.left + rect.width / 2, rect.top + rect.height / 2);
                  }} />
              ))}
            </div>
            <p className="torn-caption">{finished ? 'Todos los trocitos, otra vez juntos.' : 'Arrastra una pieza hasta su lugar. También puedes tocar una pieza y después una zona de la foto.'}</p>
          </div>
          <div className="torn-tray" role="group" aria-label="Trocitos de la foto">
            <p className="torn-tray-title">{finished ? 'Recuerdo recuperado' : 'Los trocitos'}</p>
            <div className="torn-pieces">
              {order.map((id, index) => placed.includes(id) ? null : (
                <button type="button" key={id} aria-label={'Pieza ' + (id + 1)} aria-pressed={selected === id}
                  className={'torn-piece' + (selected === id ? ' is-selected' : '')}
                  style={{ '--piece-tilt': (index % 2 ? 4 : -5) + 'deg' } as CSSProperties}
                  onDragStart={(event) => event.preventDefault()}
                  onPointerDown={(event) => {
                    if (event.button !== 0) return;
                    ignoreClick.current = false;
                    setSelected(id);
                    event.currentTarget.setPointerCapture?.(event.pointerId);
                    dragRef.current = { id, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, moved: false };
                  }}
                  onClick={() => {
                    if (ignoreClick.current) { ignoreClick.current = false; return; }
                    setSelected(id);
                  }}>
                  <Fragment piece={pieces[id]!} src={puzzle.photo.src} height={height} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <p className="feedback" role="status">{feedback}</p>
      {finished && <button type="button" className="btn btn-primary" onClick={() => {
        if (completed.current) return;
        completed.current = true;
        onSolved();
      }}>Guardar nuestro recuerdo</button>}
      {ghost && active && createPortal(
        <div className="torn-ghost" aria-hidden="true" style={{ left: ghost.x, top: ghost.y, width: active.width / 1000 * boardWidth, height: active.height / 1000 * boardWidth }}>
          <Fragment piece={active} src={puzzle.photo.src} height={height} />
        </div>, document.body,
      )}
    </div>
  );
}
