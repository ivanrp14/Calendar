import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';

const umbrellas = {
  red: { label: 'Rojo', cloth: '#bd5557', fold: '#e99085', shade: '#813b42' },
  yellow: { label: 'Amarillo', cloth: '#eac24e', fold: '#ffe598', shade: '#a47534' },
  green: { label: 'Verde', cloth: '#548a70', fold: '#9cc3a2', shade: '#315c4a' },
  blue: { label: 'Azul', cloth: '#5284ad', fold: '#9ec5db', shade: '#365975' },
};

type Umbrella = keyof typeof umbrellas;
const initial: Umbrella[] = ['red', 'green', 'blue', 'yellow'];
const solution: Umbrella[] = ['green', 'blue', 'yellow', 'red'];
const clues = [
  'El paraguas amarillo no está en ninguno de los extremos.',
  'El azul está inmediatamente a la izquierda del amarillo.',
  'El rojo está a la derecha del amarillo.',
  'El verde está a la izquierda del azul.',
];

function UmbrellaArt({ color }: { color: Umbrella }) {
  const { cloth, fold, shade } = umbrellas[color];
  return (
    <svg viewBox="0 0 100 108" className="mclarens-umbrella" aria-hidden="true">
      <path d="M50 18v70c0 16 23 17 23 1v-2" fill="none" stroke="#402e29" strokeWidth="6" strokeLinecap="round" />
      <path d="M50 23v60" fill="none" stroke="#bd9570" strokeWidth="3" strokeLinecap="round" />
      <path d="M50 14v8" fill="none" stroke="#402e29" strokeWidth="4" strokeLinecap="round" />
      <path d="M8 58C12 36 26 22 50 22S88 36 92 58q-12-8-22 0-10-8-20 0-10-8-20 0-10-8-22 0Z" fill={cloth} stroke={shade} strokeWidth="4" strokeLinejoin="round" />
      <path d="M30 56Q33 30 50 23Q67 30 70 56Q60 49 50 56Q39 49 30 56Z" fill={fold} fillOpacity=".62" />
      <path d="M50 25v30M29 55Q33 34 44 26M71 55Q67 34 56 26" fill="none" stroke={shade} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19 42q8-12 20-15" fill="none" stroke={fold} strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function UmbrellasPuzzleView({ onSolved }: { onSolved: () => void }) {
  const [order, setOrder] = useState(initial);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const [ghost, setGhost] = useState<{ color: Umbrella; x: number; y: number } | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ index: number; id: number; x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  function swap(from: number, to: number) {
    if (from !== to) {
      setOrder((previous) => previous.map((color, index) => index === from ? previous[to]! : index === to ? previous[from]! : color));
      setFeedback('');
    }
    setSelected(null);
  }

  function clickSlot(event: MouseEvent<HTMLButtonElement>, index: number) {
    const ignore = suppressClick.current && event.detail !== 0;
    suppressClick.current = false;
    if (ignore) return;
    if (selected === null) setSelected(index);
    else swap(selected, index);
  }

  function slotAt(x: number, y: number) {
    const slot = document.elementFromPoint(x, y)?.closest<HTMLButtonElement>('[data-umbrella-slot]');
    return slot && board.current?.contains(slot) ? Number(slot.dataset.umbrellaSlot) : null;
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, index: number) {
    if (event.button !== 0 || drag.current) return;
    suppressClick.current = false;
    drag.current = { index, id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || active.id !== event.pointerId) return;
    if (!active.moved && Math.hypot(event.clientX - active.x, event.clientY - active.y) < 7) return;
    active.moved = true;
    setGhost({ color: order[active.index]!, x: event.clientX, y: event.clientY });
    setTarget(slotAt(event.clientX, event.clientY));
  }

  function cancelDrag() {
    drag.current = null;
    setGhost(null);
    setTarget(null);
  }

  function finishDrag(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || active.id !== event.pointerId) return;
    if (active.moved) {
      suppressClick.current = true;
      const destination = slotAt(event.clientX, event.clientY);
      if (destination !== null) swap(active.index, destination);
    }
    cancelDrag();
  }

  function check() {
    if (order.every((color, index) => color === solution[index])) onSolved();
    else setFeedback('Todavía hay algún paraguas fuera de su sitio. Revisa las pistas y prueba otra vez.');
  }

  return (
    <div className="mclarens-game">
      <div className="mclarens-rack">
        <div className="mclarens-sign">MacLaren’s</div>
        <div className="mclarens-slots" ref={board} role="group" aria-label="Guardarropa. Cuatro espacios de izquierda a derecha.">
          {order.map((color, index) => (
            <button key={index} type="button" className="mclarens-slot" data-umbrella-slot={index} data-color={color}
              data-drop={target === index} data-drag-source={ghost?.color === color}
              aria-pressed={selected === index} aria-label={'Posición ' + (index + 1) + ': paraguas ' + umbrellas[color].label.toLowerCase()}
              style={{ '--umbrella-accent': umbrellas[color].fold } as CSSProperties}
              onClick={(event) => clickSlot(event, index)} onPointerDown={(event) => startDrag(event, index)}
              onPointerMove={moveDrag} onPointerUp={finishDrag} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}>
              <span className="mclarens-number" aria-hidden="true">{index + 1}</span>
              <UmbrellaArt color={color} />
              <span className="mclarens-label">{umbrellas[color].label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mclarens-clues">
        <h3>Pistas del guardarropa</h3>
        <ul>{clues.map((clue) => <li key={clue}>{clue}</li>)}</ul>
        <p className="mclarens-help">Arrastra un paraguas a otro espacio o pulsa dos paraguas para intercambiarlos.</p>
        <p className="mclarens-selection" role="status">
          {selected === null ? '' : umbrellas[order[selected]!].label + ' seleccionado. Elige otro espacio.'}
        </p>
        <div className="mclarens-actions">
          <button type="button" className="btn btn-primary" onClick={check}>Comprobar el orden</button>
          <button type="button" className="btn" disabled={order.every((color, index) => color === initial[index])} onClick={() => {
            setOrder(initial); setSelected(null); setFeedback('');
          }}>Reiniciar</button>
        </div>
        <p className="mclarens-feedback" role="status">{feedback}</p>
      </div>
      {ghost && createPortal(
        <span className="mclarens-ghost" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true"><UmbrellaArt color={ghost.color} /></span>,
        document.body)}
    </div>
  );
}
