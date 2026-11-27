import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { checkOrder, shuffleDifferent } from '../../lib/puzzles';
import type { OrderPuzzle } from '../../types';
import { Gallery, Lightbox } from '../Photos';

interface Props {
  puzzle: OrderPuzzle;
  seed: number;
  onSolved: () => void;
}

interface Drag {
  id: string;
  pointerId: number;
  startX: number;
  startY: number;
  rect: DOMRect;
}

interface LiftedCard {
  drag: Drag;
  x: number;
  y: number;
  index: number;
}

function moveTo(order: string[], id: string, index: number): string[] {
  const next = order.filter((item) => item !== id);
  next.splice(index, 0, id);
  return next;
}

export function OrderPuzzleView({ puzzle, seed, onSolved }: Props) {
  const [order, setOrder] = useState(() => shuffleDifferent(puzzle.correctOrder, seed));
  const [wrong, setWrong] = useState(false);
  const [announce, setAnnounce] = useState('');
  const [lifted, setLifted] = useState<LiftedCard | null>(null);
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const liftedRef = useRef<LiftedCard | null>(null);
  const scrollFrame = useRef<number | null>(null);
  const before = useRef(new Map<string, { left: number; top: number }>());
  const animations = useRef(new Map<HTMLElement, Animation>());

  const label = (id: string) => puzzle.items.find((item) => item.id === id)?.label ?? id;
  const displayed = lifted ? moveTo(order, lifted.drag.id, lifted.index) : order;
  const cards = () => [...(listRef.current?.querySelectorAll<HTMLElement>('[data-order-id]') ?? [])];

  const stopScrolling = () => {
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current = null;
  };

  useEffect(() => stopScrolling, []);

  const capturePositions = () => {
    before.current = new Map(cards().map((slot) => [
      slot.dataset.orderId!,
      slot.firstElementChild!.getBoundingClientRect(),
    ]));
  };

  useLayoutEffect(() => {
    if (!before.current.size) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    for (const slot of cards()) {
      const card = slot.firstElementChild as HTMLElement;
      const previous = before.current.get(slot.dataset.orderId!);
      animations.current.get(card)?.cancel();
      animations.current.delete(card);
      if (!previous || reduce || !card.animate || slot.dataset.orderId === lifted?.drag.id) continue;
      const rect = slot.getBoundingClientRect();
      const x = previous.left - rect.left;
      const y = previous.top - rect.top;
      if (x || y) {
        const animation = card.animate(
          [{ transform: 'translate(' + x + 'px, ' + y + 'px)' }, { transform: 'none' }],
          { duration: 230, easing: 'cubic-bezier(.2,.75,.3,1)' },
        );
        animations.current.set(card, animation);
      }
    }
    before.current.clear();
  }, [order, lifted?.index]); // Solo cuando cambia la posición de alguna tarjeta.

  const commit = (id: string, index: number) => {
    setOrder(moveTo(order, id, index));
    setAnnounce(label(id) + ' ahora está en la posición ' + (index + 1) + ' de ' + order.length);
    setWrong(false);
  };

  const start = (event: ReactPointerEvent<HTMLOListElement>) => {
    if (event.button !== 0 || dragRef.current || (event.target as Element).closest('button')) return;
    const slot = (event.target as Element).closest<HTMLElement>('[data-order-id]');
    if (!slot) return;
    dragRef.current = {
      id: slot.dataset.orderId!,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      rect: slot.getBoundingClientRect(),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const positionAt = (drag: Drag, clientX: number, clientY: number): LiftedCard => {
    const x = drag.rect.left + clientX - drag.startX;
    const y = drag.rect.top + clientY - drag.startY;
    const center = y + drag.rect.height / 2;
    const slots = cards().filter((slot) => slot.dataset.orderId !== drag.id);
    const next = slots.findIndex((slot) => {
      const rect = slot.getBoundingClientRect();
      return center < rect.top + rect.height / 2;
    });
    return { drag, x, y, index: next < 0 ? slots.length : next };
  };

  const updateLifted = (next: LiftedCard) => {
    if (next.index !== (liftedRef.current?.index ?? order.indexOf(next.drag.id))) capturePositions();
    liftedRef.current = next;
    setLifted(next);
  };

  const scrollWhileDragging = () => {
    scrollFrame.current = null;
    const current = liftedRef.current;
    const scroller = document.scrollingElement;
    if (!current || !scroller) return;
    const { drag, x, y } = current;
    const pointerX = drag.startX + x - drag.rect.left;
    const pointerY = drag.startY + y - drag.rect.top;
    const edge = 56;
    const delta = Math.max(0, pointerY - window.innerHeight + edge) - Math.max(0, edge - pointerY);
    if (!delta) return;
    const oldTop = scroller.scrollTop;
    scroller.scrollTop += Math.sign(delta) * Math.min(18, Math.max(1, Math.abs(delta) / 4));
    if (scroller.scrollTop === oldTop) return;
    updateLifted(positionAt(drag, pointerX, pointerY));
    scrollFrame.current = requestAnimationFrame(scrollWhileDragging);
  };

  const follow = (event: ReactPointerEvent<HTMLOListElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!liftedRef.current && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) <= 5) return;
    updateLifted(positionAt(drag, event.clientX, event.clientY));
    if (scrollFrame.current === null) scrollFrame.current = requestAnimationFrame(scrollWhileDragging);
  };

  const finish = (event: ReactPointerEvent<HTMLOListElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    const current = liftedRef.current;
    liftedRef.current = null;
    stopScrolling();
    if (!current) return;
    capturePositions();
    if (event.type === 'pointerup') {
      const next = positionAt(drag, event.clientX, event.clientY);
      before.current.set(drag.id, { left: next.x, top: next.y });
      commit(drag.id, next.index);
    } else {
      before.current.set(drag.id, { left: current.x, top: current.y });
    }
    setLifted(null);
  };

  const move = (id: string, index: number) => {
    capturePositions();
    commit(id, index);
  };

  const check = () => {
    if (checkOrder(puzzle, order)) onSolved();
    else setWrong(true);
  };

  return (
    <div className={'puzzle' + (puzzle.layout === 'album' ? ' photo-album-game' : '')}>
      <p className="puzzle-prompt">{puzzle.prompt}</p>
      {puzzle.layout === 'album' && <p className="album-order-hint">También puedes usar los botones para mover cada foto o tocarla para ampliarla.</p>}
      <ol
        className="order-list"
        ref={listRef}
        onPointerDown={start}
        onPointerMove={follow}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
      >
        {displayed.map((id, index) => {
          const item = puzzle.items.find((entry) => entry.id === id);
          const photo = item?.photo;
          return (
          <li key={id} data-order-id={id} className="order-slot">
            <div className={'order-card' + (lifted?.drag.id === id ? ' is-dragging' : '')}>
              <span className="order-handle" aria-hidden="true">⠿</span>
              <span className="order-pos" aria-hidden="true">{index + 1}</span>
              {photo && (puzzle.layout === 'album' ? (
                <button type="button" className="album-photo-button" aria-label={'Ampliar foto: ' + photo.alt}
                  onClick={() => setPhotoIndex(puzzle.items.findIndex((entry) => entry.id === id))}>
                  <img src={photo.src} alt="" draggable={false} style={photo.focus ? { objectPosition: photo.focus } : undefined} />
                </button>
              ) : (
                <img className="order-photo" src={photo.src} alt="" draggable={false} />
              ))}
              {puzzle.layout === 'album' ? (
                <div className="album-card-caption">
                  <span className="album-page-label">Recuerdo {index + 1}</span>
                  <span className="order-label">{label(id)}</span>
                </div>
              ) : (
                <span className="order-label">{label(id)}</span>
              )}
              <span className="order-buttons">
                <button
                  type="button"
                  className="btn btn-icon"
                  onClick={() => move(id, index - 1)}
                  disabled={!!lifted || index === 0}
                  aria-label={'Subir ' + label(id)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn btn-icon"
                  onClick={() => move(id, index + 1)}
                  disabled={!!lifted || index === order.length - 1}
                  aria-label={'Bajar ' + label(id)}
                >
                  ↓
                </button>
              </span>
            </div>
          </li>
          );
        })}
      </ol>

      {lifted && createPortal(
        <div
          className="order-ghost"
          style={{ width: lifted.drag.rect.width, height: lifted.drag.rect.height, left: lifted.x, top: lifted.y }}
          aria-hidden="true"
        >
          <span className="order-handle">⠿</span>
          <span className="order-pos">{lifted.index + 1}</span>
          {puzzle.layout === 'album' && puzzle.items.find((item) => item.id === lifted.drag.id)?.photo && (
            <img className="album-ghost-photo" src={puzzle.items.find((item) => item.id === lifted.drag.id)!.photo!.src} alt="" />
          )}
          <span className="order-label">{label(lifted.drag.id)}</span>
        </div>,
        document.body,
      )}

      <button type="button" className="btn btn-primary" onClick={check} disabled={!!lifted}>
        Comprobar
      </button>
      <p className="feedback" role="status">
        {wrong ? 'Todavía no está en el orden correcto. Sigue moviendo tarjetas.' : ''}
      </p>
      {puzzle.layout === 'album' && puzzle.albumPhotos && (
        <Gallery photos={puzzle.albumPhotos} title="Más recuerdos" />
      )}
      <p className="sr-only" aria-live="polite">{announce}</p>
      {photoIndex !== null && puzzle.items[photoIndex]?.photo && (
        <Lightbox
          photos={puzzle.items.map((item) => item.photo).filter((photo) => photo !== undefined)}
          index={puzzle.items.slice(0, photoIndex).filter((item) => item.photo).length}
          onChange={(index) => {
            const item = puzzle.items.filter((entry) => entry.photo)[index];
            if (item) setPhotoIndex(puzzle.items.indexOf(item));
          }}
          onClose={() => setPhotoIndex(null)}
        />
      )}
    </div>
  );
}
